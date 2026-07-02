package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

import java.util.UUID;

@Getter
@Schema(description = "Kết quả đăng nhập / đăng ký")
public class AuthResponse {

    @Schema(description = "Access token JWT (hết hạn sau 24h)")
    private final String accessToken;

    @Schema(description = "Refresh token (hết hạn sau 7 ngày)")
    private final String refreshToken;

    @Schema(description = "Thông tin người dùng")
    private final UserInfo user;

    public AuthResponse(String accessToken, String refreshToken, UserInfo user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;
    }

    @Getter
    @Schema(description = "Thông tin cơ bản của người dùng")
    public static class UserInfo {
        private final UUID id;
        private final String email;
        private final String fullName;
        private final String role;

        public UserInfo(UUID id, String email, String fullName, String role) {
            this.id = id;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
        }

    }
}

