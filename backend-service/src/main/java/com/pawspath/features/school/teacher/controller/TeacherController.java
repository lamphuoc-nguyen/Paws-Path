package com.pawspath.features.school.teacher.controller;

import com.pawspath.features.school.teacher.dto.AttendanceSubmitRequest;
import com.pawspath.features.school.session.dto.ClassSessionDto;
import com.pawspath.features.school.teacher.dto.FeedbackSendRequest;
import com.pawspath.features.school.teacher.dto.TeacherStudentDto;
import com.pawspath.features.school.teacher.dto.HomeworkCreateRequest;
import com.pawspath.features.school.common.entity.Homework;
import com.pawspath.features.school.common.entity.HomeworkSubmission;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.entity.TeacherFeedback;
import com.pawspath.features.school.common.entity.Attendance;
import com.pawspath.features.school.common.entity.AttendanceRecord;
import com.pawspath.features.school.common.entity.StudentEarthActivity;
import com.pawspath.features.school.teacher.service.ClassService;
import com.pawspath.features.school.session.service.LiveSessionService;
import com.pawspath.features.school.teacher.service.TeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.pawspath.features.auth.entity.User;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/teacher")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TEACHER')")
public class TeacherController {

    private final ClassService classService;
    private final LiveSessionService liveSessionService;
    private final TeacherService teacherService;

    // ── Dashboard Stats ──────────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    public ResponseEntity<TeacherService.TeacherDashboardStats> getDashboardStats(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getDashboardStats(currentUser.getId()));
    }

    // ── Class Management ─────────────────────────────────────────────────────

    @GetMapping("/classes")
    public ResponseEntity<List<SchoolClass>> getMyClasses(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(classService.getClassesByTeacher(currentUser.getId()));
    }

    @GetMapping("/classes/{classId}")
    public ResponseEntity<SchoolClass> getClassById(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(classService.getClassForTeacher(currentUser.getId(), classId));
    }

    @GetMapping("/classes/{classId}/students")
    public ResponseEntity<List<TeacherStudentDto>> getStudentsInClass(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getStudentsInClass(currentUser.getId(), classId));
    }

    // ── Live Sessions ────────────────────────────────────────────────────────

    @PostMapping("/classes/{classId}/sessions/start")
    public ResponseEntity<ClassSessionDto> startSession(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        // Ownership is validated inside the service (verifyClassOwnership)
        return ResponseEntity.ok(liveSessionService.startSession(currentUser.getId(), classId));
    }

    @PostMapping("/classes/{classId}/sessions/end")
    public ResponseEntity<Void> endSession(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        liveSessionService.endSession(currentUser.getId(), classId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/classes/{classId}/sessions/active")
    public ResponseEntity<ClassSessionDto> getActiveSession(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        ClassSessionDto session = liveSessionService.getActiveSession(currentUser.getId(), classId);
        return session != null ? ResponseEntity.ok(session) : ResponseEntity.notFound().build();
    }

    // ── Student Earth Activities (3D Map Monitoring) ─────────────────────────

    @GetMapping("/sessions/{sessionId}/activities")
    public ResponseEntity<List<StudentEarthActivity>> getSessionActivities(
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getSessionActivities(currentUser.getId(), sessionId));
    }

    @GetMapping("/classes/{classId}/activities")
    public ResponseEntity<List<StudentEarthActivity>> getClassActivities(
            @PathVariable UUID classId,
            @RequestParam(required = false) Integer limit,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getClassActivities(currentUser.getId(), classId, limit));
    }

    // ── Attendance ────────────────────────────────────────────────────────────

    @PostMapping("/classes/{classId}/attendances")
    public ResponseEntity<Void> submitAttendance(
            @PathVariable UUID classId,
            @RequestBody AttendanceSubmitRequest request,
            @AuthenticationPrincipal User currentUser) {
        teacherService.submitAttendance(currentUser.getId(), classId, request);
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).build();
    }

    @GetMapping("/classes/{classId}/attendances")
    public ResponseEntity<List<Attendance>> getAttendances(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getAttendances(currentUser.getId(), classId));
    }

    @GetMapping("/attendances/{attendanceId}/records")
    public ResponseEntity<List<AttendanceRecord>> getAttendanceRecords(
            @PathVariable UUID attendanceId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getAttendanceRecords(currentUser.getId(), attendanceId));
    }

    // ── Homework ──────────────────────────────────────────────────────────────

    @GetMapping("/classes/{classId}/homeworks")
    public ResponseEntity<List<Homework>> getHomeworksInClass(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getHomeworksInClass(currentUser.getId(), classId));
    }

    @PostMapping("/classes/{classId}/homeworks")
    public ResponseEntity<Homework> createHomework(
            @PathVariable UUID classId,
            @RequestBody HomeworkCreateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(teacherService.createHomework(currentUser.getId(), classId, request));
    }

    @GetMapping("/classes/{classId}/homeworks/{homeworkId}/submissions")
    public ResponseEntity<List<HomeworkSubmission>> getHomeworkSubmissions(
            @PathVariable UUID classId,
            @PathVariable UUID homeworkId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getSubmissions(currentUser.getId(), classId, homeworkId));
    }

    // ── Feedback ──────────────────────────────────────────────────────────────

    @PostMapping("/students/{studentId}/feedbacks")
    public ResponseEntity<TeacherFeedback> sendFeedback(
            @PathVariable UUID studentId,
            @RequestBody FeedbackSendRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(teacherService.sendFeedback(currentUser.getId(), studentId, request));
    }

    @GetMapping("/students/{studentId}/feedbacks")
    public ResponseEntity<List<TeacherFeedback>> getFeedbacksForStudent(
            @PathVariable UUID studentId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(teacherService.getFeedbacksForStudent(currentUser.getId(), studentId));
    }
}

