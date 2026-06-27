package com.pawspath.features.auth;

import com.pawspath.features.auth.AuthResponse;
import com.pawspath.features.auth.UserEntity;
import org.springframework.stereotype.Component;

@Component
public class AuthMapper {

    /**
     * Convert UserEntity to AuthResponse
     */
    public AuthResponse toAuthResponse(UserEntity user, String accessToken, String refreshToken) {
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .fullName(user.getFullName())
                        .role(user.getRole().name())
                        .build())
                .build();
    }
}

