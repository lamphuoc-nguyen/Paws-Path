package com.pawspath.features.school.parent.controller;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.student.dto.AttendanceSummaryDto;
import com.pawspath.features.school.student.dto.HomeworkStatusDto;
import com.pawspath.features.school.common.entity.StudentEarthActivity;
import com.pawspath.features.school.common.entity.TeacherFeedback;
import com.pawspath.features.school.parent.service.ParentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/parent")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PARENT')")
public class ParentController {

    private final ParentService parentService;


    /** View attendance history for a specific child. */
    @GetMapping("/children/{childId}/attendance")
    public ResponseEntity<List<AttendanceSummaryDto>> getChildAttendance(
            @PathVariable UUID childId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(parentService.getChildAttendance(currentUser.getId(), childId));
    }

    /** View homework list and submission status for a specific child. */
    @GetMapping("/children/{childId}/homeworks")
    public ResponseEntity<List<HomeworkStatusDto>> getChildHomeworks(
            @PathVariable UUID childId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(parentService.getChildHomeworks(currentUser.getId(), childId));
    }

    /** View teacher feedbacks received by a specific child. */
    @GetMapping("/children/{childId}/feedbacks")
    public ResponseEntity<List<TeacherFeedback>> getChildFeedbacks(
            @PathVariable UUID childId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(parentService.getChildFeedbacks(currentUser.getId(), childId));
    }

    /** View Earth exploration activity log for a specific child. */
    @GetMapping("/children/{childId}/activities")
    public ResponseEntity<List<StudentEarthActivity>> getChildActivities(
            @PathVariable UUID childId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(parentService.getChildActivities(currentUser.getId(), childId));
    }
}

