package com.pawspath.features.school.student.service;

import com.pawspath.features.school.student.dto.AttendanceSummaryDto;
import com.pawspath.features.school.student.dto.HomeworkStatusDto;
import com.pawspath.features.school.student.dto.HomeworkSubmitRequest;
import com.pawspath.features.school.common.entity.*;
import com.pawspath.features.school.common.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentHomeworkService {

    private final HomeworkSubmissionRepository homeworkSubmissionRepository;
    private final HomeworkRepository homeworkRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final TeacherFeedbackRepository teacherFeedbackRepository;
    private final SchoolStudentRepository schoolStudentRepository;

    // ── Submit Homework ───────────────────────────────────────────────────────

    @Transactional
    public com.pawspath.features.school.common.entity.HomeworkSubmission submitHomework(UUID studentId, UUID homeworkId, HomeworkSubmitRequest request) {
        Homework homework = homeworkRepository.findById(homeworkId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Homework not found"));

        if (LocalDateTime.now().isAfter(homework.getDueDate())) {
            throw com.pawspath.common.exception.AppException.badRequest("Cannot submit after due date");
        }

        HomeworkSubmission submission = homeworkSubmissionRepository
                .findByHomeworkIdAndStudentId(homeworkId, studentId)
                .orElseThrow(() -> new AccessDeniedException("Student is not assigned this homework"));

        if ("GRADED".equals(submission.getStatus())) {
            throw new IllegalStateException("Homework is already graded, cannot resubmit");
        }

        submission.setStatus("SUBMITTED");
        submission.setScore(request.getScore());
        submission.setSubmittedAt(LocalDateTime.now());
        return homeworkSubmissionRepository.save(submission);
    }

    // ── Get My Homeworks ──────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<HomeworkStatusDto> getMyHomeworks(UUID studentId) {
        List<HomeworkSubmission> submissions = homeworkSubmissionRepository.findByStudentId(studentId);
        return submissions.stream().map(sub -> HomeworkStatusDto.builder()
                .homeworkId(sub.getHomework().getId())
                .title(sub.getHomework().getTitle())
                .type(sub.getHomework().getType())
                .dueDate(sub.getHomework().getDueDate())
                .status(sub.getStatus())
                .score(sub.getScore())
                .submittedAt(sub.getSubmittedAt())
                .build()
        ).collect(Collectors.toList());
    }

    // ── Get My Attendance ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceSummaryDto> getMyAttendance(UUID studentId) {
        List<AttendanceRecord> records = attendanceRecordRepository.findByStudentId(studentId);
        return records.stream().map(r -> AttendanceSummaryDto.builder()
                .date(r.getAttendance().getDate())
                .status(r.getStatus())
                .build()
        ).collect(Collectors.toList());
    }

    // ── Get My Feedbacks ──────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<TeacherFeedback> getMyFeedbacks(UUID studentId) {
        return teacherFeedbackRepository.findByStudentId(studentId);
    }

    // ── Get My Class ──────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public com.pawspath.features.school.common.entity.SchoolClass getMyClass(UUID studentId) {
        com.pawspath.features.school.common.entity.SchoolStudent ss = schoolStudentRepository.findByStudentId(studentId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.badRequest("Student is not enrolled in any class"));
        com.pawspath.features.school.common.entity.SchoolClass sc = ss.getSchoolClass();
        if (sc != null) {
            org.hibernate.Hibernate.initialize(sc);
        }
        return sc;
    }
}

