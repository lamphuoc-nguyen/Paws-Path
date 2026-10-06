package com.pawspath.features.auth.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.ChangePasswordRequest;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.mapper.AuthMapper;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.entity.UserProfile;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuthMapper authMapper;
    private final com.pawspath.features.school.common.repository.SchoolRepository schoolRepository;

    // ── Đăng ký ───────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw AppException.conflict("Email đã được sử dụng");
        }

        User.Role targetRole = User.Role.PARENT; // Default
        if (request.getRole() != null && !request.getRole().isBlank()) {
            try {
                targetRole = User.Role.valueOf(request.getRole().toUpperCase());
                if (targetRole == User.Role.ADMIN || targetRole == User.Role.STUDENT) {
                    throw AppException.badRequest("Role không hợp lệ. Chỉ chấp nhận PARENT, TEACHER, SCHOOL_ADMIN");
                }
            } catch (IllegalArgumentException e) {
                throw AppException.badRequest("Role không hợp lệ. Chỉ chấp nhận PARENT, TEACHER, SCHOOL_ADMIN");
            }
        }
        
        if (targetRole == User.Role.PARENT) {
            if (request.getRelationshipType() == null || request.getRelationshipType().isBlank()) {
                throw AppException.badRequest("Loại quan hệ không được để trống đối với PARENT");
            }
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(targetRole);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setFullName(request.getFullName());
        profile.setRelationshipType(request.getRelationshipType());
        user.setProfile(profile);

        userRepository.save(user);

        if (targetRole == User.Role.SCHOOL_ADMIN) {
            com.pawspath.features.school.common.entity.School school = new com.pawspath.features.school.common.entity.School();
            school.setOwnerId(user.getId());
            school.setName("School of " + request.getFullName());
            String domain = "pawspath.com";
            if (request.getEmail() != null && request.getEmail().contains("@")) {
                domain = request.getEmail().substring(request.getEmail().indexOf("@") + 1);
            }
            school.setDomain(domain);
            school.setContactEmail(user.getEmail());
            school.setType("STANDARD");
            schoolRepository.save(school);
        }

        log.info("Đăng ký thành công: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // ── Đăng nhập ─────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getIdentifier();

        // AuthenticationManager tự ném BadCredentialsException nếu sai — GlobalExceptionHandler bắt trả 401
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );

        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByUsername(identifier))
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        log.info("Đăng nhập thành công: {}", user.getEmail() != null ? user.getEmail() : user.getUsername());
        return buildAuthResponse(user);
    }

    // ── Refresh token ──────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();

        if (!jwtUtil.isRefreshToken(token)) {
            throw AppException.unauthorized("Refresh token không hợp lệ hoặc đã hết hạn");
        }

        UUID userId;
        try {
            userId = UUID.fromString(jwtUtil.extractSubject(token));
        } catch (IllegalArgumentException e) {
            throw AppException.unauthorized("Token subject không hợp lệ");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        if (!user.isActive()) {
            throw AppException.unauthorized("Tài khoản đã bị vô hiệu hoá");
        }
        if (user.getRefreshToken() == null || !user.getRefreshToken().equals(token)) {
            throw AppException.unauthorized("Refresh token không khớp");
        }
        if (user.isRefreshTokenRevoked()) {
            throw AppException.unauthorized("Refresh token đã bị thu hồi");
        }
        if (user.getRefreshTokenExpiry() != null && user.getRefreshTokenExpiry().isBefore(LocalDateTime.now())) {
            throw AppException.unauthorized("Refresh token đã hết hạn");
        }

        return buildAuthResponse(user);
    }

    // ── Đăng xuất ─────────────────────────────────────────────────────────────

    @Transactional
    public void logout(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));
        user.setRefreshTokenRevoked(true);
        userRepository.save(user);
    }

    /** Logout when the access token has expired: revoke the session the refresh cookie belongs to. */
    @Transactional
    public void logoutByRefreshToken(String token) {
        if (!jwtUtil.isRefreshToken(token)) return;
        UUID userId;
        try {
            userId = UUID.fromString(jwtUtil.extractSubject(token));
        } catch (IllegalArgumentException e) {
            return;
        }
        userRepository.findById(userId)
                .filter(user -> token.equals(user.getRefreshToken()))
                .ifPresent(user -> {
                    user.setRefreshTokenRevoked(true);
                    userRepository.save(user);
                });
    }

    // ── Đổi mật khẩu ──────────────────────────────────────────────────────────

    /**
     * Đổi mật khẩu của chính user. Trả token mới: refresh token cũ bị thay thế,
     * nên các thiết bị khác mất phiên khi access token của họ hết hạn.
     */
    @Transactional
    public AuthResponse changePassword(UUID userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw AppException.badRequest("Mật khẩu hiện tại không đúng");
        }
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw AppException.badRequest("Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setMustChangePassword(false);
        log.info("Đổi mật khẩu: {}", userId);
        return buildAuthResponse(user);
    }

    // ── Helper (package-private) ───────────────────────────────────────────────

    AuthResponse buildAuthResponse(User user) {
        Map<String, Object> claims = Map.of("role", user.getRole().name());
        String subject = user.getId().toString();

        String accessToken  = jwtUtil.generateAccessToken(subject, claims);
        String refreshToken = jwtUtil.generateRefreshToken(subject);

        user.setRefreshToken(refreshToken);
        user.setRefreshTokenExpiry(LocalDateTime.now().plusDays(7));
        user.setRefreshTokenRevoked(false);
        userRepository.save(user);

        return authMapper.toAuthResponse(user, accessToken, refreshToken);
    }
}
