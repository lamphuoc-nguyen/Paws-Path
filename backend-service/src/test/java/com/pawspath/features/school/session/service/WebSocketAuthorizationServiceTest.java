package com.pawspath.features.school.session.service;

import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.repository.SchoolClassRepository;
import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebSocketAuthorizationServiceTest {

    @Mock
    private SchoolStudentRepository schoolStudentRepository;

    @Mock
    private SchoolClassRepository schoolClassRepository;

    @InjectMocks
    private WebSocketAuthorizationService service;

    private UUID studentId;
    private UUID classId;
    private SchoolStudent schoolStudent;
    private SchoolClass schoolClass;

    @BeforeEach
    void setUp() {
        studentId  = UUID.randomUUID();
        classId    = UUID.randomUUID();

        schoolClass = new SchoolClass();
        schoolClass.setId(classId);

        schoolStudent = new SchoolStudent();
        schoolStudent.setSchoolClass(schoolClass);
    }

    // ── studentBelongsToClass ─────────────────────────────────────────────────

    @Test
    void studentBelongsToClass_returnsTrue_whenStudentIsInClass() {
        when(schoolStudentRepository.findByStudentId(studentId))
                .thenReturn(Optional.of(schoolStudent));

        assertThat(service.studentBelongsToClass(studentId, classId)).isTrue();
    }

    @Test
    void studentBelongsToClass_returnsFalse_whenStudentIsInDifferentClass() {
        UUID otherClassId = UUID.randomUUID();
        SchoolClass otherClass = new SchoolClass();
        otherClass.setId(otherClassId);
        schoolStudent.setSchoolClass(otherClass);

        when(schoolStudentRepository.findByStudentId(studentId))
                .thenReturn(Optional.of(schoolStudent));

        assertThat(service.studentBelongsToClass(studentId, classId)).isFalse();
    }

    @Test
    void studentBelongsToClass_returnsFalse_whenStudentNotEnrolled() {
        when(schoolStudentRepository.findByStudentId(studentId))
                .thenReturn(Optional.empty());

        assertThat(service.studentBelongsToClass(studentId, classId)).isFalse();
    }

    // ── teacherOwnsClass ──────────────────────────────────────────────────────

    @Test
    void teacherOwnsClass_returnsTrue_whenTeacherOwnsClass() {
        UUID teacherId = UUID.randomUUID();
        when(schoolClassRepository.existsByIdAndTeacherId(classId, teacherId)).thenReturn(true);

        assertThat(service.teacherOwnsClass(teacherId, classId)).isTrue();
    }

    @Test
    void teacherOwnsClass_returnsFalse_whenAnotherTeacherOwnsClass() {
        UUID teacherId = UUID.randomUUID();
        when(schoolClassRepository.existsByIdAndTeacherId(classId, teacherId)).thenReturn(false);

        assertThat(service.teacherOwnsClass(teacherId, classId)).isFalse();
    }
}


