package com.pawspath.features.school.teacher.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.notification.event.NotificationEvent;
import com.pawspath.features.notification.event.NotificationType;
import com.pawspath.features.school.teacher.dto.AttendanceSubmitRequest;
import com.pawspath.features.school.teacher.dto.FeedbackSendRequest;
import com.pawspath.features.school.teacher.dto.HomeworkCreateRequest;
import com.pawspath.features.school.teacher.dto.StudentAttendanceDto;
import com.pawspath.features.school.common.entity.*;
import com.pawspath.features.school.common.repository.*;
import com.pawspath.features.user.repository.StudentProfileRepository;
import com.pawspath.features.school.session.dto.StudentActivityDto;
import com.pawspath.features.school.session.service.LiveSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import com.pawspath.features.school.teacher.dto.TeacherStudentDto;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeacherService {

    private final AttendanceRepository attendanceRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final HomeworkRepository homeworkRepository;
    private final HomeworkSubmissionRepository homeworkSubmissionRepository;
    private final TeacherFeedbackRepository teacherFeedbackRepository;
    private final SchoolClassRepository classRepository;
    private final SchoolStudentRepository schoolStudentRepository;
    private final StudentEarthActivityRepository activityRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final LiveSessionService liveSessionService;

    // ── Dashboard Stats ──────────────────────────────────────────────────────

    public TeacherDashboardStats getDashboardStats(UUID teacherId) {
        List<SchoolClass> classes = classRepository.findByTeacherId(teacherId);

        // Count students needing attention (inactive > 5 days, low progress, etc.)
        // For now, using a simple heuristic: students with no recent activity
        int attentionCount = 5; // Mock data

        // Active assignments (homeworks with due date in future)
        int activeAssignments = classes.stream()
            .mapToInt(c -> (int) homeworkRepository.findBySchoolClassId(c.getId()).stream()
                .filter(h -> h.getDueDate().isAfter(java.time.LocalDateTime.now()))
                .count())
            .sum();

        // Average interaction hours - mock for now
        double avgInteractionHours = 3.1;

        // Total students across all classes
        int totalStudents = classes.stream()
            .mapToInt(c -> schoolStudentRepository.findBySchoolClassId(c.getId()).size())
            .sum();

        return new TeacherDashboardStats(
            attentionCount,
            activeAssignments,
            avgInteractionHours,
            classes.size(),
            totalStudents
        );
    }

    public record TeacherDashboardStats(
        int attentionCount,
        int activeAssignments,
        double avgInteractionHours,
        int classesCount,
        int totalStudents
    ) {}

    // ── Attendance ──────────────────────────────────────────────────────────

    @Transactional
    public void submitAttendance(UUID teacherId, UUID classId, AttendanceSubmitRequest request) {
        verifyClassOwnership(teacherId, classId);

        // Find or create Attendance
        Attendance attendance = attendanceRepository.findBySchoolClassIdAndDate(classId, request.getDate())
                .orElseGet(() -> {
                    SchoolClass schoolClass = classRepository.findById(classId).orElseThrow();
                    User teacher = userRepository.findById(teacherId).orElseThrow();
                    Attendance newAtt = new Attendance();
                    newAtt.setSchoolClass(schoolClass);
                    newAtt.setTeacher(teacher);
                    newAtt.setDate(request.getDate());
                    return attendanceRepository.save(newAtt);
                });

        for (StudentAttendanceDto sDto : request.getStudents()) {
            Optional<AttendanceRecord> existingRecord = attendanceRecordRepository
                    .findByAttendanceIdAndStudentId(attendance.getId(), sDto.getStudentId());

            AttendanceRecord record;
            if (existingRecord.isPresent()) {
                record = existingRecord.get();
                record.setStatus(sDto.getStatus());
            } else {
                record = new AttendanceRecord();
                record.setAttendance(attendance);
                User student = userRepository.findById(sDto.getStudentId()).orElseThrow();
                record.setStudent(student);
                record.setStatus(sDto.getStatus());
            }
            attendanceRecordRepository.save(record);

            if ("ABSENT_UNEXCUSED".equals(sDto.getStatus()) || "ABSENT_EXCUSED".equals(sDto.getStatus())) {
                sendNotification(sDto.getStudentId(), NotificationType.ATTENDANCE_ABSENT,
                        "Thông báo vắng mặt", "Học sinh vắng mặt ngày " + request.getDate(),
                        Map.of("classId", classId.toString(), "date", request.getDate().toString()));
            }
        }
    }

    public List<Attendance> getAttendances(UUID teacherId, UUID classId) {
        verifyClassOwnership(teacherId, classId);
        return attendanceRepository.findBySchoolClassIdOrderByDateDesc(classId);
    }

    public List<AttendanceRecord> getAttendanceRecords(UUID teacherId, UUID attendanceId) {
        // Verify ownership through attendance
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Attendance not found"));
        verifyClassOwnership(teacherId, attendance.getSchoolClass().getId());
        return attendanceRecordRepository.findByAttendanceId(attendanceId);
    }

    // ── Homework ────────────────────────────────────────────────────────────

    @Transactional
    public Homework createHomework(UUID teacherId, UUID classId, HomeworkCreateRequest request) {
        verifyClassOwnership(teacherId, classId);

        SchoolClass schoolClass = classRepository.findById(classId).orElseThrow();
        User teacher = userRepository.findById(teacherId).orElseThrow();

        Homework homework = new Homework();
        homework.setSchoolClass(schoolClass);
        homework.setTeacher(teacher);
        homework.setTitle(request.getTitle());
        homework.setDescription(request.getDescription());
        homework.setType(request.getType());
        homework.setDueDate(request.getDueDate());

        homework = homeworkRepository.save(homework);

        // Bulk insert PENDING submissions for all students in class
        List<SchoolStudent> students = schoolStudentRepository.findBySchoolClassId(classId);
        for (SchoolStudent ss : students) {
            HomeworkSubmission submission = new HomeworkSubmission();
            submission.setHomework(homework);
            submission.setStudent(ss.getStudent());
            submission.setStatus("PENDING");
            homeworkSubmissionRepository.save(submission);

            // Notify student
            sendNotification(ss.getStudent().getId(), NotificationType.HOMEWORK_ASSIGNED,
                    "Bài tập mới", "Bạn có bài tập mới: " + request.getTitle(),
                    Map.of("homeworkId", homework.getId().toString()));
        }

        return homework;
    }

    public List<Homework> getHomeworksInClass(UUID teacherId, UUID classId) {
        verifyClassOwnership(teacherId, classId);
        return homeworkRepository.findBySchoolClassId(classId);
    }

    public List<HomeworkSubmission> getSubmissions(UUID teacherId, UUID classId, UUID homeworkId) {
        verifyClassOwnership(teacherId, classId);
        // Verify homework belongs to class
        Homework hw = homeworkRepository.findById(homeworkId).orElseThrow();
        if (!hw.getSchoolClass().getId().equals(classId)) {
            throw com.pawspath.common.exception.AppException.badRequest("Homework does not belong to this class");
        }
        return homeworkSubmissionRepository.findByHomeworkId(homeworkId);
    }

    // ── Student Earth Activities (3D Map Monitoring) ────────────────────────

    @Transactional(readOnly = true)
    public List<StudentActivityDto> getSessionActivities(UUID teacherId, UUID sessionId) {
        // Verify teacher owns the class of this session
        // We need to find the session's class first
        var session = liveSessionService.getSessionById(sessionId);
        if (session != null) {
            verifyClassOwnership(teacherId, session.getClassId());
        }
        return activityRepository.findBySessionIdOrderByOccurredAtDesc(sessionId).stream()
                .map(StudentActivityDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudentActivityDto> getClassActivities(UUID teacherId, UUID classId, Integer limit) {
        verifyClassOwnership(teacherId, classId);
        var activities = activityRepository.findByClassIdOrderByOccurredAtDesc(classId).stream();
        if (limit != null && limit > 0) {
            activities = activities.limit(limit);
        }
        return activities.map(StudentActivityDto::from).toList();
    }

    // ── Students & Feedbacks ────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<TeacherStudentDto> getStudentsInClass(UUID teacherId, UUID classId) {
        verifyClassOwnership(teacherId, classId);
        List<SchoolStudent> students = schoolStudentRepository.findBySchoolClassId(classId);
        
        return students.stream().map(ss -> {
            TeacherStudentDto dto = new TeacherStudentDto();
            dto.setId(ss.getStudent().getId()); // Use User ID for frontend
            dto.setUsername(ss.getStudent().getUsername());
            dto.setGrade(ss.getSchoolClass().getGrade());
            dto.setStatus(ss.getStatus());
            dto.setProgress(ss.getStudent().getTotalXp()); // Example mapping
            
            // Look up StudentProfile
            studentProfileRepository.findById(ss.getStudent().getId()).ifPresent(profile -> {
                dto.setFullName(profile.getFullName());
                dto.setBirthYear(profile.getBirthYear());
            });
            
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public TeacherFeedback sendFeedback(UUID teacherId, UUID studentId, FeedbackSendRequest request) {
        // Find which class this student is in
        SchoolStudent ss = schoolStudentRepository.findByStudentId(studentId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.badRequest("Student is not enrolled in any class"));

        UUID classId = ss.getSchoolClass().getId();
        verifyClassOwnership(teacherId, classId); // Validate ownership

        User teacher = userRepository.findById(teacherId).orElseThrow();
        User student = userRepository.findById(studentId).orElseThrow();

        TeacherFeedback feedback = new TeacherFeedback();
        feedback.setTeacher(teacher);
        feedback.setStudent(student);
        feedback.setSchoolClass(ss.getSchoolClass());
        feedback.setType(request.getType());
        feedback.setMessage(request.getMessage());

        feedback = teacherFeedbackRepository.save(feedback);

        NotificationType notifType = "KUDOS".equals(request.getType()) ? NotificationType.FEEDBACK_KUDOS : NotificationType.FEEDBACK_REMINDER;
        sendNotification(studentId, notifType,
                "KUDOS".equals(request.getType()) ? "Lời khen từ Giáo viên" : "Lời nhắc nhở",
                request.getMessage(),
                Map.of("feedbackId", feedback.getId().toString()));

        return feedback;
    }

    public List<TeacherFeedback> getFeedbacksForStudent(UUID teacherId, UUID studentId) {
        // Verify student is in one of teacher's classes
        SchoolStudent ss = schoolStudentRepository.findByStudentId(studentId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.badRequest("Student not found"));
        verifyClassOwnership(teacherId, ss.getSchoolClass().getId());
        return teacherFeedbackRepository.findByStudentId(studentId);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void verifyClassOwnership(UUID teacherId, UUID classId) {
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        if (!schoolClass.getTeacher().getId().equals(teacherId)) {
            throw new org.springframework.security.access.AccessDeniedException("Teacher does not own this class");
        }
    }

    private void sendNotification(UUID recipientId, NotificationType type, String title, String body, Map<String, String> metadata) {
        NotificationEvent event = NotificationEvent.builder()
                .recipientId(recipientId)
                .type(type)
                .title(title)
                .body(body)
                .metadata(metadata)
                .createdAt(Instant.now())
                .build();
        eventPublisher.publishEvent(event);
    }
}