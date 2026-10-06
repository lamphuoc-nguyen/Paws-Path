package com.pawspath.features.school.student.controller;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.student.dto.AttendanceSummaryDto;
import com.pawspath.features.school.student.dto.HomeworkStatusDto;
import com.pawspath.features.school.student.dto.HomeworkSubmitRequest;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.common.entity.TeacherFeedback;
import com.pawspath.features.school.student.service.StudentHomeworkService;
import com.pawspath.features.school.session.dto.StudentLiveSessionDto;
import com.pawspath.features.school.session.service.LiveSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT')")
public class StudentHomeworkController {

    private final StudentHomeworkService studentHomeworkService;
    private final LiveSessionService liveSessionService;

    // ── Submit Homework ───────────────────────────────────────────────────────

    @PostMapping("/homeworks/{homeworkId}/submit")
    public ResponseEntity<com.pawspath.features.school.common.entity.HomeworkSubmission> submitHomework(
            @PathVariable UUID homeworkId,
            @RequestBody HomeworkSubmitRequest request,
            @AuthenticationPrincipal User currentUser) {
        com.pawspath.features.school.common.entity.HomeworkSubmission submission = 
                studentHomeworkService.submitHomework(currentUser.getId(), homeworkId, request);
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).body(submission);
    }

    // ── View My Homeworks ─────────────────────────────────────────────────────

    @GetMapping("/homeworks")
    public ResponseEntity<List<HomeworkStatusDto>> getMyHomeworks(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(studentHomeworkService.getMyHomeworks(currentUser.getId()));
    }

    // ── View My Attendance ────────────────────────────────────────────────────

    @GetMapping("/attendance")
    public ResponseEntity<List<AttendanceSummaryDto>> getMyAttendance(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(studentHomeworkService.getMyAttendance(currentUser.getId()));
    }

    // ── View My Feedbacks ─────────────────────────────────────────────────────

    @GetMapping("/feedbacks")
    public ResponseEntity<List<TeacherFeedback>> getMyFeedbacks(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(studentHomeworkService.getMyFeedbacks(currentUser.getId()));
    }

    // ── View My Class ─────────────────────────────────────────────────────────

    @GetMapping("/class")
    public ResponseEntity<com.pawspath.features.school.common.entity.SchoolClass> getMyClass(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(studentHomeworkService.getMyClass(currentUser.getId()));
    }

    // ── My Class's Live Session ───────────────────────────────────────────────

    /** The class channel the student's map follows; 204 when the student is not in a class. */
    @GetMapping("/live-session")
    public ResponseEntity<StudentLiveSessionDto> getMyLiveSession(@AuthenticationPrincipal User currentUser) {
        return liveSessionService.getLiveSessionForStudent(currentUser.getId())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}

