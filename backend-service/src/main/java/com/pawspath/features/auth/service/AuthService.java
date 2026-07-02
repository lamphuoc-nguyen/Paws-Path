package com.pawspath.features.auth.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.dto.AuthResponse;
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

    // ── Đăng ký ───────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw AppException.conflict("Email đã được sử dụng");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.PARENT);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setFullName(request.getFullName());
        profile.setRelationshipType(request.getRelationshipType());
        user.setProfile(profile);

        userRepository.save(user);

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

        if (!jwtUtil.isValid(token)) {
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
