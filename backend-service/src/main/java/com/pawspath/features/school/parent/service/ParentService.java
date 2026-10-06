package com.pawspath.features.school.parent.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.student.dto.AttendanceSummaryDto;
import com.pawspath.features.school.student.dto.HomeworkStatusDto;
import com.pawspath.features.school.common.entity.AttendanceRecord;
import com.pawspath.features.school.common.entity.HomeworkSubmission;
import com.pawspath.features.school.session.dto.StudentActivityDto;
import com.pawspath.features.school.common.entity.TeacherFeedback;
import com.pawspath.features.school.common.repository.AttendanceRecordRepository;
import com.pawspath.features.school.common.repository.HomeworkSubmissionRepository;
import com.pawspath.features.school.common.repository.StudentEarthActivityRepository;
import com.pawspath.features.school.common.repository.TeacherFeedbackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ParentService {

    private final UserRepository userRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final HomeworkSubmissionRepository homeworkSubmissionRepository;
    private final TeacherFeedbackRepository teacherFeedbackRepository;
    private final StudentEarthActivityRepository earthActivityRepository;

    // ── Get My Children ───────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<User> getMyChildren(UUID parentId) {
        return userRepository.findByManagedByIdAndManagedByType(parentId, "PARENT");
    }

    // ── Get Child Attendance ──────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceSummaryDto> getChildAttendance(UUID parentId, UUID childId) {
        verifyChildOwnership(parentId, childId);
        return attendanceRecordRepository.findByStudentId(childId).stream()
                .map(r -> AttendanceSummaryDto.builder()
                        .date(r.getAttendance().getDate())
                        .status(r.getStatus())
                        .build())
                .collect(Collectors.toList());
    }

    // ── Get Child Homeworks ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<HomeworkStatusDto> getChildHomeworks(UUID parentId, UUID childId) {
        verifyChildOwnership(parentId, childId);
        return homeworkSubmissionRepository.findByStudentId(childId).stream()
                .map(sub -> HomeworkStatusDto.builder()
                        .homeworkId(sub.getHomework().getId())
                        .title(sub.getHomework().getTitle())
                        .type(sub.getHomework().getType())
                        .dueDate(sub.getHomework().getDueDate())
                        .status(sub.getStatus())
                        .score(sub.getScore())
                        .submittedAt(sub.getSubmittedAt())
                        .build())
                .collect(Collectors.toList());
    }

    // ── Get Child Feedbacks ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<TeacherFeedback> getChildFeedbacks(UUID parentId, UUID childId) {
        verifyChildOwnership(parentId, childId);
        return teacherFeedbackRepository.findByStudentId(childId);
    }

    // ── Get Child Earth Activity Log ──────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<StudentActivityDto> getChildActivities(UUID parentId, UUID childId) {
        verifyChildOwnership(parentId, childId);
        return earthActivityRepository.findByStudentId(childId).stream()
                .map(StudentActivityDto::from)
                .toList();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Ensures the given child is managed by this parent.
     * Throws AccessDeniedException if not — prevents cross-parent data leakage.
     */
    private void verifyChildOwnership(UUID parentId, UUID childId) {
        User child = userRepository.findById(childId)
                .orElseThrow(() -> new com.pawspath.common.exception.AppException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "CHILD_NOT_FOUND",
                        "Không tìm thấy thông tin học sinh"
                ));
        if (!parentId.equals(child.getManagedById()) || !"PARENT".equals(child.getManagedByType())) {
            throw new AccessDeniedException("This child does not belong to the requesting parent");
        }
    }
}
