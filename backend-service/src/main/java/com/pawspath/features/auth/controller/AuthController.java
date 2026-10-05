package com.pawspath.features.auth.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.RefreshTokenCookie;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth", description = "Đăng ký, đăng nhập, refresh token, đăng xuất")
@RequiredArgsConstructor
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;
    private final RefreshTokenCookie refreshCookie;
    private final ObjectMapper objectMapper;

    // ── Đăng ký ───────────────────────────────────────────────────────────────

    @Operation(summary = "Đăng ký tài khoản Parent mới")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Đăng ký thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Dữ liệu không hợp lệ"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Email đã tồn tại")
    })
    @SecurityRequirements  // Không cần JWT
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {

        AuthResponse data = refreshCookie.issue(response, authService.register(request));
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đăng ký thành công", data));
    }

    // ── Đăng nhập ─────────────────────────────────────────────────────────────

    @Operation(summary = "Đăng nhập bằng email (Parent/Teacher/Admin) hoặc username (Student)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng nhập thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Sai email/username hoặc mật khẩu")
    })
    @SecurityRequirements  // Không cần JWT
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {

        AuthResponse data = refreshCookie.issue(response, authService.login(request));
        return ResponseEntity.ok(ApiResponse.ok("Đăng nhập thành công", data));
    }

    // ── Refresh token ──────────────────────────────────────────────────────────

    @Operation(summary = "Làm mới access token bằng refresh token (cookie httpOnly pp_refresh)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Token mới"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Refresh token không hợp lệ hoặc đã thu hồi")
    })
    @SecurityRequirements  // Dùng refresh token — không cần access token
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {

        // Cookie first; a JSON body {"refreshToken": ...} is still accepted for one release so
        // sessions started before the cookie existed (token kept in localStorage) can switch over.
        // No @RequestBody: a body-less POST may carry any Content-Type and must not fail to parse.
        String token = refreshCookie.read(request).orElseGet(() -> legacyBodyToken(request));
        if (token == null || token.isBlank()) {
            throw AppException.unauthorized("Thiếu refresh token");
        }
        AuthResponse data = refreshCookie.issue(response, authService.refreshToken(new RefreshTokenRequest(token)));
        return ResponseEntity.ok(ApiResponse.ok("Token đã được làm mới", data));
    }

    private String legacyBodyToken(HttpServletRequest request) {
        String contentType = request.getContentType();
        if (contentType == null || !contentType.toLowerCase().contains("json")) return null;
        try {
            JsonNode node = objectMapper.readTree(request.getInputStream());
            return node == null ? null : node.path("refreshToken").asText(null);
        } catch (IOException e) {
            return null;
        }
    }

    // ── Đăng xuất ─────────────────────────────────────────────────────────────

    @Operation(
            summary = "Đăng xuất",
            description = "Revoke refresh token trên server. Client tự xóa token khỏi bộ nhớ."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng xuất thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Chưa xác thực")
    })
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest request,
            HttpServletResponse response) {

        refreshCookie.clear(response);
        if (principal == null) {
            // Access token already expired: revoke through the refresh cookie instead
            refreshCookie.read(request).ifPresent(authService::logoutByRefreshToken);
        } else if (principal instanceof com.pawspath.features.auth.entity.User) {
            UUID userId = ((com.pawspath.features.auth.entity.User) principal).getId();
            authService.logout(userId);
            log.info("User đăng xuất: {}", userId);
        } else if (principal != null) {
            try {
                UUID userId = UUID.fromString(principal.getUsername());
                authService.logout(userId);
                log.info("User đăng xuất: {}", userId);
            } catch (IllegalArgumentException e) {
                log.warn("Không thể parse userId khi logout: {}", principal.getUsername());
            }
        }
        return ResponseEntity.ok(ApiResponse.ok("Đăng xuất thành công", null));
    }
}
