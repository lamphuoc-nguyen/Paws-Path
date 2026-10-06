package com.pawspath.features.school.session.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.common.entity.ClassSession;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.entity.StudentEarthActivity;
import com.pawspath.features.school.common.repository.ClassSessionRepository;
import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import com.pawspath.features.school.common.repository.StudentEarthActivityRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.transaction.PlatformTransactionManager;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClassActivityLoggerTest {

    @Mock private SchoolStudentRepository schoolStudentRepository;
    @Mock private ClassSessionRepository sessionRepository;
    @Mock private StudentEarthActivityRepository activityRepository;
    @Mock private UserRepository userRepository;
    @Mock private PlatformTransactionManager transactionManager;

    private ClassActivityLogger logger;
    private UUID studentId;
    private UUID classId;
    private SchoolClass schoolClass;

    @BeforeEach
    void setUp() {
        logger = new ClassActivityLogger(schoolStudentRepository, sessionRepository, activityRepository,
                userRepository, transactionManager);
        studentId = UUID.randomUUID();
        classId = UUID.randomUUID();
        schoolClass = new SchoolClass();
        schoolClass.setId(classId);
    }

    private void enrol() {
        SchoolStudent enrolment = new SchoolStudent();
        enrolment.setSchoolClass(schoolClass);
        when(schoolStudentRepository.findByStudentId(studentId)).thenReturn(Optional.of(enrolment));
    }

    @Test
    void logs_whenClassHasActiveSession() {
        enrol();
        ClassSession session = new ClassSession();
        session.setId(UUID.randomUUID());
        User student = new User();
        student.setId(studentId);
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE")).thenReturn(List.of(session));
        when(userRepository.getReferenceById(studentId)).thenReturn(student);

        logger.logIfInLiveSession(studentId, ClassActivityLogger.DISCOVERY, "ha-noi:volcano");

        ArgumentCaptor<StudentEarthActivity> saved = ArgumentCaptor.forClass(StudentEarthActivity.class);
        verify(activityRepository).save(saved.capture());
        assertThat(saved.getValue().getSession()).isSameAs(session);
        assertThat(saved.getValue().getSchoolClass()).isSameAs(schoolClass);
        assertThat(saved.getValue().getStudent()).isSameAs(student);
        assertThat(saved.getValue().getActionType()).isEqualTo("DISCOVERY");
        assertThat(saved.getValue().getTargetSlug()).isEqualTo("ha-noi:volcano");
    }

    @Test
    void skips_whenNoActiveSession() {
        enrol();
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE")).thenReturn(Collections.emptyList());

        logger.logIfInLiveSession(studentId, ClassActivityLogger.DISCOVERY, "ha-noi:volcano");

        verify(activityRepository, never()).save(any());
    }

    @Test
    void skips_whenStudentNotEnrolled() {
        when(schoolStudentRepository.findByStudentId(studentId)).thenReturn(Optional.empty());

        logger.logIfInLiveSession(studentId, ClassActivityLogger.LANDMARK_VISIT, "landmark-id");

        verify(activityRepository, never()).save(any());
    }

    @Test
    void neverThrows_whenWritingFails() {
        enrol();
        ClassSession session = new ClassSession();
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE")).thenReturn(List.of(session));
        when(activityRepository.save(any())).thenThrow(new IllegalStateException("db down"));

        assertThatCode(() -> logger.logIfInLiveSession(studentId, ClassActivityLogger.DISCOVERY, "x:y"))
                .doesNotThrowAnyException();
        // The failed write's own transaction is rolled back, not the caller's
        verify(transactionManager).rollback(any());
    }
}
