package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.common.entity.School;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.repository.SchoolRepository;
import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import com.pawspath.features.subscription.service.SubscriptionService;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.StudentProfileRepository;
import com.pawspath.features.user.repository.UserProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceResetPasswordTest {

    @Mock private UserRepository userRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private UserProfileRepository userProfileRepository;
    @Mock private ParentStudentLinkRepository parentStudentLinkRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private SubscriptionService subscriptionService;
    @Mock private SchoolRepository schoolRepository;
    @Mock private SchoolStudentRepository schoolStudentRepository;

    @InjectMocks private UserService service;

    private User student;
    private User schoolAdmin;
    private School school;

    @BeforeEach
    void setUp() {
        student = user(User.Role.STUDENT);
        schoolAdmin = user(User.Role.SCHOOL_ADMIN);
        school = new School();
        school.setId(UUID.randomUUID());
        school.setOwnerId(schoolAdmin.getId());
    }

    @Test
    void schoolAdmin_canResetStudentOfOwnSchool() {
        stubUsers();
        when(schoolRepository.findByOwnerId(schoolAdmin.getId())).thenReturn(Optional.of(school));
        when(schoolStudentRepository.findByStudentId(student.getId())).thenReturn(Optional.of(enrolment(school)));
        when(passwordEncoder.encode("NewPassword1")).thenReturn("hashed");

        service.resetStudentPassword(student.getId(), "NewPassword1", schoolAdmin.getId());

        assertThat(student.getPassword()).isEqualTo("hashed");
        assertThat(student.isRefreshTokenRevoked()).isTrue();
    }

    @Test
    void schoolAdmin_cannotResetStudentOfAnotherSchool() {
        School otherSchool = new School();
        otherSchool.setId(UUID.randomUUID());
        stubUsers();
        when(schoolRepository.findByOwnerId(schoolAdmin.getId())).thenReturn(Optional.of(school));
        when(schoolStudentRepository.findByStudentId(student.getId())).thenReturn(Optional.of(enrolment(otherSchool)));

        assertForbidden(() -> service.resetStudentPassword(student.getId(), "NewPassword1", schoolAdmin.getId()));
    }

    @Test
    void schoolAdmin_cannotResetStudentNotEnrolledAnywhere() {
        stubUsers();
        when(schoolRepository.findByOwnerId(schoolAdmin.getId())).thenReturn(Optional.of(school));
        when(schoolStudentRepository.findByStudentId(student.getId())).thenReturn(Optional.empty());

        assertForbidden(() -> service.resetStudentPassword(student.getId(), "NewPassword1", schoolAdmin.getId()));
    }

    @Test
    void unlinkedParent_getsForbidden() {
        User parent = user(User.Role.PARENT);
        when(userRepository.findById(student.getId())).thenReturn(Optional.of(student));
        when(userRepository.findById(parent.getId())).thenReturn(Optional.of(parent));
        when(parentStudentLinkRepository.existsByParentIdAndStudentIdAndStatus(parent.getId(), student.getId(), "ACTIVE"))
                .thenReturn(false);

        assertForbidden(() -> service.resetStudentPassword(student.getId(), "NewPassword1", parent.getId()));
    }

    @Test
    void shortPassword_getsBadRequest() {
        assertThatThrownBy(() -> service.resetStudentPassword(student.getId(), "short", schoolAdmin.getId()))
                .isInstanceOfSatisfying(AppException.class,
                        e -> assertThat(e.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void nonStudentTarget_getsNotFound() {
        User teacher = user(User.Role.TEACHER);
        when(userRepository.findById(teacher.getId())).thenReturn(Optional.of(teacher));

        assertThatThrownBy(() -> service.resetStudentPassword(teacher.getId(), "NewPassword1", schoolAdmin.getId()))
                .isInstanceOfSatisfying(AppException.class,
                        e -> assertThat(e.getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private void stubUsers() {
        when(userRepository.findById(student.getId())).thenReturn(Optional.of(student));
        when(userRepository.findById(schoolAdmin.getId())).thenReturn(Optional.of(schoolAdmin));
    }

    private void assertForbidden(org.assertj.core.api.ThrowableAssert.ThrowingCallable call) {
        assertThatThrownBy(call).isInstanceOfSatisfying(AppException.class,
                e -> assertThat(e.getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
        verify(userRepository, never()).save(any());
    }

    private static SchoolStudent enrolment(School school) {
        SchoolStudent ss = new SchoolStudent();
        ss.setSchool(school);
        return ss;
    }

    private static User user(User.Role role) {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setRole(role);
        return user;
    }
}
