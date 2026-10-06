package com.pawspath.features.school.teacher.service;

import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.repository.SchoolClassRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClassServiceTest {

    @Mock
    private SchoolClassRepository classRepository;

    @InjectMocks
    private ClassService service;

    private UUID teacherId;
    private UUID classId;
    private SchoolClass schoolClass;

    @BeforeEach
    void setUp() {
        teacherId   = UUID.randomUUID();
        classId     = UUID.randomUUID();
        schoolClass = new SchoolClass();
        schoolClass.setId(classId);
    }

    // ── getClassesByTeacher ───────────────────────────────────────────────────

    @Test
    void getClassesByTeacher_returnsClassList() {
        when(classRepository.findByTeacherId(teacherId)).thenReturn(List.of(schoolClass));

        List<SchoolClass> result = service.getClassesByTeacher(teacherId);

        assertThat(result).hasSize(1).contains(schoolClass);
    }

    @Test
    void getClassesByTeacher_returnsEmptyList_whenNoClasses() {
        when(classRepository.findByTeacherId(teacherId)).thenReturn(List.of());

        assertThat(service.getClassesByTeacher(teacherId)).isEmpty();
    }

    // ── getClassById ──────────────────────────────────────────────────────────

    @Test
    void getClassById_returnsClass_whenFound() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        SchoolClass result = service.getClassById(classId);

        assertThat(result).isEqualTo(schoolClass);
    }

    @Test
    void getClassById_throwsIllegalArgument_whenNotFound() {
        when(classRepository.findById(classId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getClassById(classId))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("Class not found");
    }

    // ── getClassForTeacher ────────────────────────────────────────────────────

    @Test
    void getClassForTeacher_returnsClass_whenTeacherOwnsIt() {
        schoolClass.setTeacher(teacher(teacherId));
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        assertThat(service.getClassForTeacher(teacherId, classId)).isEqualTo(schoolClass);
    }

    @Test
    void getClassForTeacher_throwsForbidden_whenAnotherTeacherOwnsIt() {
        schoolClass.setTeacher(teacher(UUID.randomUUID()));
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        assertThatThrownBy(() -> service.getClassForTeacher(teacherId, classId))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("does not own");
    }

    private static com.pawspath.features.auth.entity.User teacher(UUID id) {
        com.pawspath.features.auth.entity.User teacher = new com.pawspath.features.auth.entity.User();
        teacher.setId(id);
        return teacher;
    }
}


