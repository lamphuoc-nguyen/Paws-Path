package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.common.security.RefreshTokenCookie;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.ChangePasswordRequest;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.service.AuthService;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.dto.UpdateAvatarRequest;
import com.pawspath.features.user.dto.UserProfileResponse;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.service.UserProgressService;
import com.pawspath.features.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User", description = "Quản lý học sinh và liên kết phụ huynh")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final RefreshTokenCookie refreshCookie;
    private final UserProgressService userProgressService;

    // ── Student management ─────────────────────────────────────────────────────

    /**
     * Parent tự tạo tài khoản cho con.
     * Link Parent-Student sẽ là ACTIVE ngay sau khi tạo.
     * Giới hạn tối đa 5 con mỗi Parent.
     */
    @Operation(summary = "Tạo tài khoản học sinh (Parent tạo cho con)")
    @PreAuthorize("hasRole('PARENT') or hasRole('SCHOOL_ADMIN')")
    @PostMapping("/students")
    public ResponseEntity<ApiResponse<StudentResponse>> createStudent(
            @Validated @RequestBody StudentCreateRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        StudentResponse r = userService.createStudent(req, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo tài khoản học sinh thành công", r));
    }

    // ── Parent link flow ───────────────────────────────────────────────────────

    /**
     * Parent link với con do TRƯỜNG tạo, bằng cách nhập verificationCode do Trường cấp.
     * Sau khi nhập đúng mã → link ACTIVE ngay.
     */
    @Operation(summary = "Parent liên kết với học sinh do Trường tạo (nhập mã xác nhận từ Trường)")
    @PreAuthorize("hasRole('PARENT')")
    @PostMapping("/links")
    public ResponseEntity<ApiResponse<String>> linkParentToSchoolStudent(
            @Validated @RequestBody LinkParentRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(userService.linkParent(req, parentId));
    }

    // ── Password reset ─────────────────────────────────────────────────────────

    @Operation(summary = "Đặt lại mật khẩu học sinh (Parent hoặc School Admin thực hiện)")
    @PreAuthorize("hasAnyRole('PARENT', 'SCHOOL_ADMIN', 'ADMIN')")
    @PostMapping("/students/{studentId}/reset-password")
    public ResponseEntity<ApiResponse<String>> resetStudentPassword(
            @PathVariable UUID studentId,
            @RequestBody String newPassword,
            @AuthenticationPrincipal UserDetails principal) {

        UUID operatorId = resolveUserId(principal);
        return ResponseEntity.ok(userService.resetStudentPassword(studentId, newPassword, operatorId));
    }

    // ── Helper ─────────────────────────────────────────────────────────────────

    /**
     * Phân giải UUID của người dùng hiện tại từ principal.
     * JWT subject luôn là UUID (set trong AuthService.buildAuthResponse).
     * Fallback tra DB theo email/username nếu principal trả về dạng khác.
     */
    private UUID resolveUserId(UserDetails principal) {
        if (principal == null) return null;
        try {
            return UUID.fromString(principal.getUsername());
        } catch (IllegalArgumentException e) {
            String identifier = principal.getUsername();
            return userRepository.findByEmail(identifier)
                    .or(() -> userRepository.findByUsername(identifier))
                    .map(User::getId)
                    .orElse(null);
        }
    }
    // ── GET /me ───────────────────────────────────────────────────────────────

    @Operation(summary = "Lấy thông tin Profile của user đang đăng nhập (mọi role)")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMe(
            @AuthenticationPrincipal UserDetails principal) {

        UUID userId = resolveUserId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", userService.getMyProfile(userId)));
    }

    // ── PUT /me/avatar ────────────────────────────────────────────────────────

    @Operation(summary = "Chọn avatar DiceBear (style:seed) cho user đang đăng nhập (mọi role, không upload ảnh)")
    @PutMapping("/me/avatar")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyAvatar(
            @RequestBody UpdateAvatarRequest request,
            @AuthenticationPrincipal UserDetails principal) {

        UUID userId = resolveUserId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Đã cập nhật avatar",
                userService.updateMyAvatar(userId, request.getAvatarCode())));
    }

    // ── PUT /me/password ──────────────────────────────────────────────────────

    @Operation(summary = "Đổi mật khẩu của user đang đăng nhập (mọi role). Trả token mới.")
    @PutMapping("/me/password")
    public ResponseEntity<ApiResponse<AuthResponse>> changeMyPassword(
            @jakarta.validation.Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal UserDetails principal,
            jakarta.servlet.http.HttpServletResponse response) {

        // New refresh token goes into the httpOnly cookie, the new access token into the body
        return ResponseEntity.ok(ApiResponse.ok("Đã đổi mật khẩu",
                refreshCookie.issue(response, authService.changePassword(CurrentUser.id(principal), request))));
    }

// ── GET /students ─────────────────────────────────────────────────────────

    @Operation(summary = "Lấy danh sách học sinh đang liên kết (chỉ dành cho PARENT)")
    @PreAuthorize("hasRole('PARENT')")
    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<StudentResponse>>> getMyStudents(
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", userService.getMyStudents(parentId)));
    }

// ── GET /students/{studentId} ─────────────────────────────────────────────

    @Operation(summary = "Lấy chi tiết 1 học sinh (chỉ PARENT có link ACTIVE với học sinh đó)")
    @PreAuthorize("hasRole('PARENT')")
    @GetMapping("/students/{studentId}")
    public ResponseEntity<ApiResponse<StudentResponse>> getStudentDetail(
            @PathVariable UUID studentId,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Thành công",
                userService.getStudentDetail(studentId, parentId)));
    }

// ── GET /students/{studentId}/progress ────────────────────────────────────

    @Operation(summary = "A linked child's level and XP (parents only)")
    @PreAuthorize("hasRole('PARENT')")
    @GetMapping("/students/{studentId}/progress")
    public ResponseEntity<ApiResponse<ProgressResponseDTO>> getStudentProgress(
            @PathVariable UUID studentId,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(ApiResponse.ok(userProgressService.getProgressForParent(parentId, studentId)));
    }
}