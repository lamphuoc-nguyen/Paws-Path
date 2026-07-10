package com.pawspath.features.school.parent.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.common.entity.Attendance;
import com.pawspath.features.school.common.entity.AttendanceRecord;
import com.pawspath.features.school.common.repository.AttendanceRecordRepository;
import com.pawspath.features.school.student.dto.AttendanceSummaryDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ParentServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private AttendanceRecordRepository attendanceRecordRepository;
    
    @InjectMocks
    private ParentService parentService;

    private UUID parentId;
    private UUID childId;
    private User child;

    @BeforeEach
    void setUp() {
        parentId = UUID.randomUUID();
        childId = UUID.randomUUID();
        
        child = new User();
        child.setId(childId);
        child.setManagedById(parentId);
        child.setManagedByType("PARENT");
    }

    @Test
    void getChildAttendance_fails_whenChildNotFound() {
        when(userRepository.findById(childId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> parentService.getChildAttendance(parentId, childId))
                .isInstanceOf(AppException.class)
                .hasMessageContaining("Không tìm thấy thông tin học sinh");
    }

    @Test
    void getChildAttendance_fails_whenChildDoesNotBelongToParent() {
        User otherChild = new User();
        otherChild.setId(childId);
        otherChild.setManagedById(UUID.randomUUID()); // Different parent

        when(userRepository.findById(childId)).thenReturn(Optional.of(otherChild));

        assertThatThrownBy(() -> parentService.getChildAttendance(parentId, childId))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("does not belong to the requesting parent");
    }

    @Test
    void getChildAttendance_success() {
        when(userRepository.findById(childId)).thenReturn(Optional.of(child));

        Attendance attendance = new Attendance();
        attendance.setDate(LocalDate.now());

        AttendanceRecord record = new AttendanceRecord();
        record.setId(UUID.randomUUID());
        record.setStatus("PRESENT");
        record.setAttendance(attendance);

        when(attendanceRecordRepository.findByStudentId(childId)).thenReturn(List.of(record));

        List<AttendanceSummaryDto> result = parentService.getChildAttendance(parentId, childId);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getStatus()).isEqualTo("PRESENT");
        assertThat(result.get(0).getDate()).isEqualTo(LocalDate.now());
    }
}
