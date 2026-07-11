package com.pawspath.features.school.student.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.common.entity.Homework;
import com.pawspath.features.school.common.entity.HomeworkSubmission;
import com.pawspath.features.school.common.repository.HomeworkRepository;
import com.pawspath.features.school.common.repository.HomeworkSubmissionRepository;
import com.pawspath.features.school.student.dto.HomeworkSubmitRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentHomeworkServiceTest {

    @Mock private HomeworkSubmissionRepository homeworkSubmissionRepository;
    @Mock private HomeworkRepository homeworkRepository;

    @InjectMocks
    private StudentHomeworkService studentHomeworkService;

    private UUID studentId;
    private UUID homeworkId;
    private Homework homework;
    private HomeworkSubmission submission;

    @BeforeEach
    void setUp() {
        studentId = UUID.randomUUID();
        homeworkId = UUID.randomUUID();

        homework = new Homework();
        homework.setId(homeworkId);
        homework.setDueDate(LocalDateTime.now().plusDays(1)); // Future due date

        submission = new HomeworkSubmission();
        submission.setId(UUID.randomUUID());
        submission.setStatus("PENDING");
        submission.setHomework(homework);
    }

    @Test
    void submitHomework_fails_whenPastDueDate() {
        homework.setDueDate(LocalDateTime.now().minusDays(1)); // Past due date
        when(homeworkRepository.findById(homeworkId)).thenReturn(Optional.of(homework));

        HomeworkSubmitRequest req = new HomeworkSubmitRequest();
        
        assertThatThrownBy(() -> studentHomeworkService.submitHomework(studentId, homeworkId, req))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("Cannot submit after due date");
    }

    @Test
    void submitHomework_fails_whenNotAssigned() {
        when(homeworkRepository.findById(homeworkId)).thenReturn(Optional.of(homework));
        when(homeworkSubmissionRepository.findByHomeworkIdAndStudentId(homeworkId, studentId))
                .thenReturn(Optional.empty());

        HomeworkSubmitRequest req = new HomeworkSubmitRequest();
        
        assertThatThrownBy(() -> studentHomeworkService.submitHomework(studentId, homeworkId, req))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Student is not assigned this homework");
    }

    @Test
    void submitHomework_fails_whenAlreadyGraded() {
        when(homeworkRepository.findById(homeworkId)).thenReturn(Optional.of(homework));
        
        submission.setStatus("GRADED");
        when(homeworkSubmissionRepository.findByHomeworkIdAndStudentId(homeworkId, studentId))
                .thenReturn(Optional.of(submission));

        HomeworkSubmitRequest req = new HomeworkSubmitRequest();
        
        assertThatThrownBy(() -> studentHomeworkService.submitHomework(studentId, homeworkId, req))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("already graded");
    }

    @Test
    void submitHomework_success() {
        when(homeworkRepository.findById(homeworkId)).thenReturn(Optional.of(homework));
        when(homeworkSubmissionRepository.findByHomeworkIdAndStudentId(homeworkId, studentId))
                .thenReturn(Optional.of(submission));

        HomeworkSubmitRequest req = new HomeworkSubmitRequest();
        req.setScore(90.0);

        studentHomeworkService.submitHomework(studentId, homeworkId, req);

        assertThat(submission.getStatus()).isEqualTo("SUBMITTED");
        assertThat(submission.getScore()).isEqualTo(90.0);
        assertThat(submission.getSubmittedAt()).isNotNull();

        verify(homeworkSubmissionRepository).save(submission);
    }
}
