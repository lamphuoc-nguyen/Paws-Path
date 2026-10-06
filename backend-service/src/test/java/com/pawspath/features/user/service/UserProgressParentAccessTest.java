package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** The parent dashboard's level/XP: only for a parent's own, actively linked child. */
@ExtendWith(MockitoExtension.class)
class UserProgressParentAccessTest {

    @Mock private UserRepository userRepository;
    @Mock private ParentStudentLinkRepository linkRepository;

    @InjectMocks
    private UserProgressService service;

    private final UUID parentId = UUID.randomUUID();
    private final UUID childId = UUID.randomUUID();

    @Test
    void linkedParentSeesTheChildsLevelAndXp() {
        User child = new User();
        child.setCurrentLevel(3);
        child.setTotalXp(320);
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")).thenReturn(true);
        when(userRepository.findById(childId)).thenReturn(Optional.of(child));

        ProgressResponseDTO progress = service.getProgressForParent(parentId, childId);

        assertThat(progress.getCurrentLevel()).isEqualTo(3);
        assertThat(progress.getTotalXp()).isEqualTo(320);
        assertThat(progress.getXpRequiredForCurrentLevel()).isEqualTo(250);
        assertThat(progress.getXpRequiredForNextLevel()).isEqualTo(500);
    }

    @Test
    void anotherParentsChildIsForbiddenAndNeverRead() {
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")).thenReturn(false);

        assertThatThrownBy(() -> service.getProgressForParent(parentId, childId))
                .isInstanceOf(AppException.class)
                .satisfies(error -> assertThat(((AppException) error).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
        verify(userRepository, never()).findById(any());
    }
}
