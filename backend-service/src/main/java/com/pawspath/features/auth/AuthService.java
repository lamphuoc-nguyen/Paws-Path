package com.pawspath.features.auth;

import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.AuthResponse;
import com.pawspath.features.auth.LoginRequest;
import com.pawspath.features.auth.RefreshTokenRequest;
import com.pawspath.features.auth.RegisterRequest;
import com.pawspath.features.auth.UserEntity;
import com.pawspath.features.auth.AuthMapper;
import com.pawspath.features.auth.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuthMapper authMapper;

    // ── Đăng ký ─────────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw AppException.conflict("Email đã được sử dụng");
        }

        UserEntity user = UserEntity.builder()
                .email(request.getEmail())
                .fullName(request.getFullName())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserEntity.Role.USER)
                .build();

        userRepository.save(user);
        log.info("Đăng ký thành công: {}", user.getEmail());

        return buildAuthResponse(user);
    }

    // ── Đăng nhập ───────────────────────────────────────────────────────────
    public AuthResponse login(LoginRequest request) {
        // Nếu sai credentials, AuthenticationManager sẽ throw BadCredentialsException
        // GlobalExceptionHandler sẽ bắt và trả 401
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserEntity user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        log.info("Đăng nhập thành công: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // ── Refresh token ────────────────────────────────────────────────────────
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();

        if (!jwtUtil.isValid(token)) {
            throw AppException.unauthorized("Refresh token không hợp lệ hoặc đã hết hạn");
        }

        String email = jwtUtil.extractEmail(token);
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        return buildAuthResponse(user);
    }

    // ── Helper ───────────────────────────────────────────────────────────────
    private AuthResponse buildAuthResponse(UserEntity user) {
        Map<String, Object> claims = Map.of("role", user.getRole().name());

        String accessToken  = jwtUtil.generateAccessToken(user.getEmail(), claims);
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());

        return authMapper.toAuthResponse(user, accessToken, refreshToken);
    }
}

