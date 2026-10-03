package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.school.teacher.dto.TeacherStudentDto;
import com.pawspath.features.school.teacher.service.TeacherService;
import com.pawspath.features.user.dto.ReviewProgressDtos;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.ReviewProgressRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ReviewProgressServiceTest {

    @Mock private ReviewProgressRepository progressRepository;
    @Mock private ParentStudentLinkRepository linkRepository;
    @Mock private TeacherService teacherService;

    @InjectMocks
    private ReviewProgressService service;

    private final UUID parentId = UUID.randomUUID();
    private final UUID childId = UUID.randomUUID();
    private ReviewProgressDtos.Summary summary;

    @BeforeEach
    void setUp() {
        summary = new ReviewProgressDtos.Summary(childId, 15, 8, 4, 16, 9, 3, 5, null, 11, 13);
        when(progressRepository.summaries(eq(List.of(childId)), eq(QuizService.MASTERED_LEVEL), any())).thenReturn(List.of(summary));
    }

    @Test
    void parentSeesTheirLinkedChild() {
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")).thenReturn(true);

        assertThat(service.forParent(parentId, childId)).isEqualTo(summary);
    }

    @Test
    void parentCannotSeeSomeoneElsesChild() {
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")).thenReturn(false);

        assertThatThrownBy(() -> service.forParent(parentId, childId)).isInstanceOf(AppException.class);
        verify(progressRepository, never()).summaries(any(), anyInt(), any());
    }

    @Test
    void teacherGetsEveryStudentInTheirClass() {
        UUID teacherId = UUID.randomUUID();
        UUID classId = UUID.randomUUID();
        TeacherStudentDto student = new TeacherStudentDto();
        student.setId(childId);
        when(teacherService.getStudentsInClass(teacherId, classId)).thenReturn(List.of(student));

        assertThat(service.forTeacherClass(teacherId, classId)).containsExactly(summary);
    }
}
