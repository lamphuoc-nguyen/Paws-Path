package com.pawspath.features.school.admin.controller;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.admin.dto.*;
import com.pawspath.features.school.teacher.dto.*;
import com.pawspath.features.school.student.dto.*;
import com.pawspath.features.school.session.dto.*;
import com.pawspath.features.school.common.entity.School;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.entity.SchoolStudent;
import com.pawspath.features.school.admin.service.SchoolAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/school-admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SCHOOL_ADMIN')")
public class SchoolAdminController {

    private final SchoolAdminService schoolAdminService;

    // ── School ────────────────────────────────────────────────────────────────

    @GetMapping("/school")
    public ResponseEntity<School> getMySchool(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getMySchool(currentUser.getId()));
    }

    // ── Classes ───────────────────────────────────────────────────────────────

    @GetMapping("/classes")
    public ResponseEntity<List<ClassSummaryDto>> getClasses(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getClasses(currentUser.getId()));
    }

    @PostMapping("/classes")
    public ResponseEntity<SchoolClass> createClass(
            @RequestBody ClassCreateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.createClass(currentUser.getId(), request));
    }

    @PutMapping("/classes/{classId}")
    public ResponseEntity<SchoolClass> updateClass(
            @PathVariable UUID classId,
            @RequestBody ClassUpdateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.updateClass(currentUser.getId(), classId, request));
    }

    @DeleteMapping("/classes/{classId}")
    public ResponseEntity<Void> deleteClass(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        schoolAdminService.deleteClass(currentUser.getId(), classId);
        return ResponseEntity.noContent().build();
    }

    // ── Students ──────────────────────────────────────────────────────────────

    @GetMapping("/classes/{classId}/students")
    public ResponseEntity<List<SchoolStudent>> getStudentsInClass(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getStudentsInClass(currentUser.getId(), classId));
    }

    @PostMapping("/students/enrol")
    public ResponseEntity<SchoolStudent> enrolStudent(
            @RequestBody EnrolStudentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(schoolAdminService.enrolStudent(currentUser.getId(), request));
    }

    @DeleteMapping("/students/{studentId}")
    public ResponseEntity<Void> removeStudent(
            @PathVariable UUID studentId,
            @AuthenticationPrincipal User currentUser) {
        schoolAdminService.removeStudent(currentUser.getId(), studentId);
        return ResponseEntity.noContent().build();
    }

    // ── Reports ───────────────────────────────────────────────────────────────

    @GetMapping("/reports/attendance")
    public ResponseEntity<List<AttendanceReportDto>> getAttendanceReport(
            @RequestParam UUID classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getAttendanceReport(currentUser.getId(), classId, from, to));
    }

    @GetMapping("/reports/homework")
    public ResponseEntity<Map<String, Object>> getHomeworkReport(
            @RequestParam UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getHomeworkReport(currentUser.getId(), classId));
    }
}

