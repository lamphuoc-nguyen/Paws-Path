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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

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
    private final UserRepository userRepository;
    private final ApplicationEventPublisher eventPublisher;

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

    public List<SchoolStudent> getStudentsInClass(UUID teacherId, UUID classId) {
        verifyClassOwnership(teacherId, classId);
        return schoolStudentRepository.findBySchoolClassId(classId);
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

