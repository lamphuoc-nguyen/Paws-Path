package com.pawspath.features.user.service;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.dto.UserProfileResponse;
import com.pawspath.features.user.entity.ParentStudentLink;
import com.pawspath.features.user.entity.StudentProfile;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.StudentProfileRepository;
import com.pawspath.features.user.repository.UserProfileRepository;
import com.pawspath.features.subscription.service.SubscriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final UserProfileRepository userProfileRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final PasswordEncoder passwordEncoder;
    private final SubscriptionService subscriptionService;
    private final com.pawspath.features.school.common.repository.SchoolRepository schoolRepository;
    private final com.pawspath.features.school.common.repository.SchoolStudentRepository schoolStudentRepository;

    /** Số con tối đa một Parent được quản lý. */
    private static final int MAX_CHILDREN_PER_PARENT = 5;

    // ── Tạo học sinh ──────────────────────────────────────────────────────────

    /**
     * Tạo tài khoản Student.
     * - Nếu người tạo là PARENT: link ACTIVE ngay, không cần mã xác nhận.
     * - Nếu người tạo là SCHOOL: link sẽ do Parent kích hoạt sau bằng verificationCode.
     * - Áp dụng giới hạn MAX_CHILDREN_PER_PARENT = 5 với Parent.
     */
    @Transactional
    public StudentResponse createStudent(StudentCreateRequest req, String createdByIdentifier) {
        String username;
        if (req.getUsername() != null && !req.getUsername().isBlank()) {
            username = req.getUsername().trim();
            if (userRepository.findByUsername(username).isPresent()) {
                throw new AppException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "Username đã tồn tại, vui lòng chọn tên đăng nhập khác.");
            }
        } else {
            // Generate username từ họ tên (loại bỏ dấu tiếng Việt)
            String base = req.getFullName().toLowerCase()
                    .replaceAll("[àáạảãâầấậẩẫăằắặẳẵ]", "a")
                    .replaceAll("[èéẹẻẽêềếệểễ]", "e")
                    .replaceAll("[ìíịỉĩ]", "i")
                    .replaceAll("[òóọỏõôồốộổỗơờớợởỡ]", "o")
                    .replaceAll("[ùúụủũưừứựửữ]", "u")
                    .replaceAll("[ỳýỵỷỹ]", "y")
                    .replaceAll("[đ]", "d")
                    .replaceAll("\\s+", ".");
            username = base + "." + (int) (Math.random() * 9000 + 1000);
        }
        String tempPassword = "Student123@";

        User student = new User();
        student.setEmail(null);
        student.setUsername(username);
        student.setPassword(passwordEncoder.encode(tempPassword));
        student.setRole(User.Role.STUDENT);
        student.setMustChangePassword(true);
        student.setActive(true);

        // Xác định người tạo
        final UUID[] creatorId       = {null};
        final boolean[] isParent     = {false};

        if (createdByIdentifier != null && !createdByIdentifier.isBlank()) {
            userRepository.findByEmail(createdByIdentifier)
                    .or(() -> userRepository.findByUsername(createdByIdentifier))
                    .ifPresent(creator -> {
                        boolean parentCreating = creator.getRole() == User.Role.PARENT;
                        student.setManagedByType(parentCreating ? "PARENT" : "SCHOOL");
                        student.setManagedById(creator.getId());
                        student.setConsentGivenBy(creator.getId());
                        student.setConsentGivenAt(LocalDateTime.now());
                        creatorId[0]   = creator.getId();
                        isParent[0]    = parentCreating;
                    });
        }

        // Kiểm tra giới hạn số con (chỉ với Parent)
        if (isParent[0] && creatorId[0] != null) {
            long activeCount = parentStudentLinkRepository.countByParentIdAndStatus(creatorId[0], "ACTIVE");
            if (activeCount >= MAX_CHILDREN_PER_PARENT) {
                throw new AppException(
                        HttpStatus.BAD_REQUEST,
                        "MAX_CHILDREN_EXCEEDED",
                        "Bạn đã đạt giới hạn " + MAX_CHILDREN_PER_PARENT + " học sinh. Không thể tạo thêm."
                );
            }

            // Chống tạo trùng lặp học sinh (cùng tên + cùng năm sinh)
            boolean isDuplicate = parentStudentLinkRepository.findByParentIdAndStatus(creatorId[0], "ACTIVE").stream()
                    .anyMatch(link -> studentProfileRepository.findById(link.getStudentId())
                            .map(p -> p.getFullName().equalsIgnoreCase(req.getFullName().trim()) 
                                    && p.getBirthYear().equals(req.getBirthYear()))
                            .orElse(false));
            if (isDuplicate) {
                throw new AppException(
                        HttpStatus.CONFLICT,
                        "DUPLICATE_STUDENT",
                        "Bạn đã tạo một học sinh với tên và năm sinh này rồi."
                );
            }
        }

        userRepository.save(student);

        // Tạo StudentProfile
        int age = Year.now().getValue() - req.getBirthYear();
        StudentProfile profile = new StudentProfile();
        profile.setUser(student);
        profile.setFullName(req.getFullName());
        profile.setBirthYear(req.getBirthYear());
        profile.setAgeBracket(age <= 12 ? "11-12" : "13-14");
        studentProfileRepository.save(profile);

        // Parent tự tạo → link ACTIVE ngay (không cần mã xác nhận)
        if (isParent[0] && creatorId[0] != null) {
            ParentStudentLink link = new ParentStudentLink();
            link.setParentId(creatorId[0]);
            link.setStudentId(student.getId());
            link.setStatus("ACTIVE");
            link.setVerificationCode(null);
            link.setCreatedAt(LocalDateTime.now());
            parentStudentLinkRepository.save(link);
        }

        // Gán gói FREE mặc định
        subscriptionService.assignDefaultFreePlan(student.getId());

        StudentResponse r = new StudentResponse();
        r.setId(student.getId());
        r.setUsername(username);
        r.setFullName(req.getFullName());
        r.setBirthYear(req.getBirthYear());
        r.setTemporaryPassword(tempPassword);
        return r;
    }

    // ── Link Parent với con do Trường tạo ─────────────────────────────────────

    /**
     * Parent nhập verificationCode do Trường cấp để liên kết với học sinh.
     * Link sẽ ACTIVE ngay — không cần Student xác nhận thêm.
     */
    @Transactional
    public ApiResponse<String> linkParent(LinkParentRequest req, UUID parentId) {
        if (parentId == null) {
            return ApiResponse.fail("Không xác định được Parent");
        }

        User student = userRepository.findByUsername(req.getUsername()).orElse(null);
        if (student == null || student.getRole() != User.Role.STUDENT) {
            return ApiResponse.fail("Không tìm thấy học sinh với username: " + req.getUsername());
        }

        if (parentStudentLinkRepository.existsByStudentIdAndStatus(student.getId(), "ACTIVE")) {
            return ApiResponse.fail("Học sinh này đã có phụ huynh đang theo dõi");
        }

        long parentLinkCount = parentStudentLinkRepository.countByParentIdAndStatus(parentId, "ACTIVE");
        if (parentLinkCount >= MAX_CHILDREN_PER_PARENT) {
            return ApiResponse.fail("Bạn đã đạt giới hạn " + MAX_CHILDREN_PER_PARENT + " học sinh theo dõi");
        }

        if (req.getVerificationCode() == null || req.getVerificationCode().isBlank()) {
            return ApiResponse.fail("Cần nhập mã xác nhận do Trường cấp để liên kết với học sinh do Trường tạo");
        }

        ParentStudentLink existing = parentStudentLinkRepository
                .findByStudentIdAndVerificationCode(student.getId(), req.getVerificationCode())
                .orElse(null);
        if (existing == null) {
            return ApiResponse.fail("Mã xác nhận không đúng hoặc đã hết hạn");
        }

        existing.setParentId(parentId);
        existing.setStatus("ACTIVE");
        parentStudentLinkRepository.save(existing);

        return ApiResponse.ok("Liên kết với học sinh thành công", "ACTIVE");
    }

    // ── Đặt lại mật khẩu học sinh ─────────────────────────────────────────────

    @Transactional
    public ApiResponse<String> resetStudentPassword(UUID studentId, String newPassword, UUID operatorId) {
        if (operatorId == null) {
            throw AppException.unauthorized("Không xác định được người thực hiện");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw AppException.badRequest("Mật khẩu mới phải ít nhất 8 ký tự");
        }

        User student = userRepository.findById(studentId)
                .filter(u -> u.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> AppException.notFound("Không tìm thấy học sinh"));

        User operator = userRepository.findById(operatorId)
                .orElseThrow(() -> AppException.unauthorized("Không xác định được người thực hiện"));

        boolean hasPermission = switch (operator.getRole()) {
            case ADMIN -> true;
            case PARENT -> parentStudentLinkRepository
                    .existsByParentIdAndStudentIdAndStatus(operatorId, studentId, "ACTIVE");
            case SCHOOL_ADMIN -> studentBelongsToAdminsSchool(operatorId, studentId);
            default -> false;
        };

        if (!hasPermission) {
            throw AppException.forbidden("Bạn không có quyền đặt lại mật khẩu cho học sinh này");
        }

        student.setPassword(passwordEncoder.encode(newPassword));
        student.setMustChangePassword(false);
        // Mật khẩu đổi thì các phiên cũ (refresh token) phải hết hiệu lực
        student.setRefreshTokenRevoked(true);
        userRepository.save(student);

        return ApiResponse.ok("Đặt lại mật khẩu thành công", "OK");
    }

    /** True if the student is enrolled in the school this admin owns. */
    private boolean studentBelongsToAdminsSchool(UUID adminId, UUID studentId) {
        return schoolRepository.findByOwnerId(adminId)
                .flatMap(school -> schoolStudentRepository.findByStudentId(studentId)
                        .map(ss -> ss.getSchool().getId().equals(school.getId())))
                .orElse(false);
    }
    // ── GET /me — Profile của user đang đăng nhập ─────────────────────────────

    public UserProfileResponse getMyProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        UserProfileResponse dto = new UserProfileResponse();
        dto.setId(user.getId());
        dto.setRole(user.getRole().name());

        if (user.getRole() == User.Role.STUDENT) {
            dto.setUsername(user.getUsername());
            studentProfileRepository.findById(userId).ifPresent(p -> {
                dto.setFullName(p.getFullName());
                dto.setBirthYear(p.getBirthYear());
                dto.setAgeBracket(p.getAgeBracket());
                dto.setAvatarCode(p.getAvatarCode());
            });
        } else {
            dto.setEmail(user.getEmail());
            if (user.getProfile() != null) {
                dto.setFullName(user.getProfile().getFullName());
                dto.setPhoneNumber(user.getProfile().getPhoneNumber());
                dto.setRelationshipType(user.getProfile().getRelationshipType());
                dto.setAvatarCode(user.getProfile().getAvatarCode());
            }
        }
        return dto;
    }

    // ── PUT /me/avatar — chọn avatar DiceBear (không upload ảnh) ──────────────

    /** Saves a DiceBear "style:seed" avatar for any role; null/blank resets to the default. */
    @Transactional
    public UserProfileResponse updateMyAvatar(UUID userId, String avatarCode) {
        String code = (avatarCode == null || avatarCode.isBlank()) ? null : avatarCode.trim();
        if (code != null && !AvatarCodes.isValid(code)) {
            throw AppException.badRequest("Mã avatar không hợp lệ");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        if (user.getRole() == User.Role.STUDENT) {
            StudentProfile profile = studentProfileRepository.findById(userId)
                    .orElseThrow(() -> AppException.notFound("Không tìm thấy hồ sơ học sinh"));
            profile.setAvatarCode(code);
            studentProfileRepository.save(profile);
        } else {
            UserProfile profile = userProfileRepository.findById(userId)
                    .orElseThrow(() -> AppException.notFound("Không tìm thấy hồ sơ người dùng"));
            profile.setAvatarCode(code);
            userProfileRepository.save(profile);
        }
        return getMyProfile(userId);
    }

// ── GET /students — Danh sách con của Parent đang đăng nhập ──────────────

    public List<StudentResponse> getMyStudents(UUID parentId) {
        List<ParentStudentLink> links = parentStudentLinkRepository
                .findByParentIdAndStatus(parentId, "ACTIVE");

        return links.stream().map(link -> {
            StudentResponse r = new StudentResponse();
            userRepository.findById(link.getStudentId()).ifPresent(s -> {
                r.setId(s.getId());
                r.setUsername(s.getUsername());
            });
            studentProfileRepository.findById(link.getStudentId()).ifPresent(p -> {
                r.setFullName(p.getFullName());
                r.setBirthYear(p.getBirthYear());
            });
            r.setSubscriptionCode(subscriptionService.getActiveSubscriptionCodeForUser(link.getStudentId()));
            r.setTemporaryPassword(null); // không trả password khi list
            return r;
        }).toList();
    }

// ── GET /students/{studentId} — Chi tiết 1 học sinh (có security check) ───

    public StudentResponse getStudentDetail(UUID studentId, UUID parentId) {
        // Security check: Parent này có được phép xem Student này không?
        boolean hasAccess = parentStudentLinkRepository
                .existsByParentIdAndStudentIdAndStatus(parentId, studentId, "ACTIVE");

        if (!hasAccess) {
            throw AppException.forbidden("Bạn không có quyền xem thông tin học sinh này");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> AppException.notFound("Không tìm thấy học sinh"));

        StudentResponse r = new StudentResponse();
        r.setId(student.getId());
        r.setUsername(student.getUsername());
        r.setTemporaryPassword(null);

        studentProfileRepository.findById(studentId).ifPresent(p -> {
            r.setFullName(p.getFullName());
            r.setBirthYear(p.getBirthYear());
        });
        return r;
    }
}
