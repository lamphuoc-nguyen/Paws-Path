package com.pawspath.features.school.admin.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.admin.dto.ClassCreateRequest;
import com.pawspath.features.school.admin.dto.EnrolStudentRequest;
import com.pawspath.features.school.common.entity.School;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SchoolAdminServiceTest {

    @Mock private SchoolRepository schoolRepository;
    @Mock private SchoolClassRepository classRepository;
    @Mock private SchoolStudentRepository schoolStudentRepository;
    @Mock private UserRepository userRepository;
    @Mock private com.pawspath.features.subscription.service.SubscriptionService subscriptionService;
    @Mock private com.pawspath.features.subscription.repository.SubscriptionRepository subscriptionRepository;
    
    @InjectMocks
    private SchoolAdminService adminService;

    private UUID adminId;
    private School school;

    @BeforeEach
    void setUp() {
        adminId = UUID.randomUUID();
        school = new School();
        school.setId(UUID.randomUUID());
        school.setOwnerId(adminId);
    }

    @Test
    void getMySchool_throwsException_whenNotOwner() {
        when(schoolRepository.findByOwnerId(adminId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> adminService.getMySchool(adminId))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("No school found");
    }

    @Test
    void createClass_success() {
        when(schoolRepository.findByOwnerId(adminId)).thenReturn(Optional.of(school));
        
        UUID teacherId = UUID.randomUUID();
        User teacher = new User();
        teacher.setId(teacherId);
        teacher.setRole(User.Role.TEACHER);
        
        when(userRepository.findById(teacherId)).thenReturn(Optional.of(teacher));
        
        ClassCreateRequest req = new ClassCreateRequest();
        req.setName("Math 101");
        req.setGrade("10");
        req.setAcademicYear("2025");
        req.setTeacherId(teacherId);

        SchoolClass savedClass = new SchoolClass();
        savedClass.setId(UUID.randomUUID());
        when(classRepository.save(any(SchoolClass.class))).thenReturn(savedClass);

        SchoolClass result = adminService.createClass(adminId, req);

        assertThat(result).isNotNull();
        verify(classRepository).save(any(SchoolClass.class));
    }

    @Test
    void enrolStudent_fails_whenTargetNotStudent() {
        when(schoolRepository.findByOwnerId(adminId)).thenReturn(Optional.of(school));
        
        UUID studentId = UUID.randomUUID();
        User wrongRole = new User();
        wrongRole.setId(studentId);
        wrongRole.setRole(User.Role.PARENT);
        
        when(userRepository.findById(studentId)).thenReturn(Optional.of(wrongRole));

        EnrolStudentRequest req = new EnrolStudentRequest();
        req.setStudentId(studentId);

        assertThatThrownBy(() -> adminService.enrolStudent(adminId, req))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("not a STUDENT");
    }

    @Test
    void enrolStudent_success() {
        when(schoolRepository.findByOwnerId(adminId)).thenReturn(Optional.of(school));
        
        UUID studentId = UUID.randomUUID();
        User student = new User();
        student.setId(studentId);
        student.setRole(User.Role.STUDENT);
        when(userRepository.findById(studentId)).thenReturn(Optional.of(student));

        UUID classId = UUID.randomUUID();
        SchoolClass sClass = new SchoolClass();
        sClass.setId(classId);
        sClass.setSchool(school);
        when(classRepository.findById(classId)).thenReturn(Optional.of(sClass));

        EnrolStudentRequest req = new EnrolStudentRequest();
        req.setStudentId(studentId);
        req.setClassId(classId);

        SchoolStudent ss = new SchoolStudent();
        ss.setId(UUID.randomUUID());
        when(schoolStudentRepository.save(any())).thenReturn(ss);

        SchoolStudent result = adminService.enrolStudent(adminId, req);
        assertThat(result).isNotNull();
        verify(schoolStudentRepository).save(any());
    }

    @Test
    void removeStudent_success() {
        when(schoolRepository.findByOwnerId(adminId)).thenReturn(Optional.of(school));
        
        UUID studentId = UUID.randomUUID();
        
        adminService.removeStudent(adminId, studentId);
        
        verify(schoolStudentRepository).deleteByStudentIdAndSchoolId(studentId, school.getId());
    }
}
