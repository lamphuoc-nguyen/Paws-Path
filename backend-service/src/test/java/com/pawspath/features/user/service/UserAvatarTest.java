package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.entity.StudentProfile;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.StudentProfileRepository;
import com.pawspath.features.user.repository.UserProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class UserAvatarTest {

    @Mock private UserRepository userRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private UserProfileRepository userProfileRepository;

    @InjectMocks
    private UserService service;

    @Test
    void acceptsOnlyKnownStylesWithShortAlphanumericSeeds() {
        assertThat(AvatarCodes.isValid("adventurer:Ab12Cd34")).isTrue();
        assertThat(AvatarCodes.isValid("fun-emoji:x")).isTrue();

        assertThat(AvatarCodes.isValid(null)).isFalse();
        assertThat(AvatarCodes.isValid("adventurer")).isFalse();
        assertThat(AvatarCodes.isValid("unknown-style:abc")).isFalse();
        assertThat(AvatarCodes.isValid("adventurer:has space")).isFalse();
        assertThat(AvatarCodes.isValid("adventurer:<svg>")).isFalse();
        assertThat(AvatarCodes.isValid("adventurer:" + "a".repeat(17))).isFalse();
        assertThat(AvatarCodes.isValid("https://evil.example/a.png")).isFalse();
    }

    @Test
    void studentAvatarIsSavedOnTheStudentProfile() {
        UUID id = UUID.randomUUID();
        User student = user(id, User.Role.STUDENT);
        StudentProfile profile = new StudentProfile();
        when(userRepository.findById(id)).thenReturn(Optional.of(student));
        when(studentProfileRepository.findById(id)).thenReturn(Optional.of(profile));

        service.updateMyAvatar(id, " pixel-art:Zz9 ");

        assertThat(profile.getAvatarCode()).isEqualTo("pixel-art:Zz9");
        verify(studentProfileRepository).save(profile);
        verify(userProfileRepository, never()).save(any());
    }

    @Test
    void adultAvatarIsSavedOnTheUserProfileAndBlankResetsIt() {
        UUID id = UUID.randomUUID();
        User teacher = user(id, User.Role.TEACHER);
        UserProfile profile = new UserProfile();
        profile.setAvatarCode("bottts:abc");
        when(userRepository.findById(id)).thenReturn(Optional.of(teacher));
        when(userProfileRepository.findById(id)).thenReturn(Optional.of(profile));

        service.updateMyAvatar(id, "  ");

        assertThat(profile.getAvatarCode()).isNull();
        verify(userProfileRepository).save(profile);
    }

    @Test
    void invalidCodeIsRejectedBeforeAnythingIsSaved() {
        UUID id = UUID.randomUUID();

        assertThatThrownBy(() -> service.updateMyAvatar(id, "https://evil.example/a.png"))
                .isInstanceOf(AppException.class);
        verify(studentProfileRepository, never()).save(any());
        verify(userProfileRepository, never()).save(any());
    }

    private static User user(UUID id, User.Role role) {
        User u = new User();
        u.setId(id);
        u.setRole(role);
        return u;
    }
}
