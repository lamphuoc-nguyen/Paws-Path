package com.pawspath.features.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
@Schema(description = "Kết quả đăng nhập / đăng ký")
public class AuthResponse {

    @Schema(description = "Access token JWT (hết hạn sau 24h)")
    private final String accessToken;

    @Schema(description = "Refresh token (hết hạn sau 7 ngày)")
    private final String refreshToken;

    @Schema(description = "Thông tin người dùng")
    private final UserInfo user;

    @Getter
    @Builder
    @Schema(description = "Thông tin cơ bản của người dùng")
    public static class UserInfo {
        private final UUID id;
        private final String email;
        private final String fullName;
        private final String role;
    }
}

