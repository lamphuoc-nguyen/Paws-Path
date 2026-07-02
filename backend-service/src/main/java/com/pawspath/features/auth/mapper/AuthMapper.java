package com.pawspath.features.auth.mapper;

import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthMapper {

    private final UserProfileRepository userProfileRepository;

    public AuthResponse toAuthResponse(User user, String accessToken, String refreshToken) {
        String fullName = userProfileRepository.findById(user.getId())
                .map(UserProfile::getFullName)
                .orElse(null); // or user.getUsername() as fallback for students

        return new AuthResponse(
                accessToken,
                refreshToken,
                new AuthResponse.UserInfo(user.getId(), user.getEmail(), fullName, user.getRole().name())
        );
    }
}

