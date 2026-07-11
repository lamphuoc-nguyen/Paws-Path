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

    @GetMapping("/dashboard")
    public ResponseEntity<SchoolAdminDashboardDto> getDashboard(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getDashboard(currentUser.getId()));
    }

    @PutMapping("/school/profile")
    public ResponseEntity<SchoolAdminDashboardDto> updateSchoolProfile(
            @RequestBody SchoolAdminRequests.SchoolProfileUpdateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.updateSchoolProfile(currentUser.getId(), request));
    }

    @DeleteMapping("/admins/{adminId}")
    public ResponseEntity<SchoolAdminDashboardDto> removeAdmin(
            @PathVariable UUID adminId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.removeAdmin(currentUser.getId(), adminId));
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

    // ── Teachers ──────────────────────────────────────────────────────────────

    @PostMapping("/teachers")
    public ResponseEntity<SchoolAdminDashboardDto> createTeacher(
            @RequestBody SchoolAdminRequests.TeacherCreateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.createTeacher(currentUser.getId(), request));
    }

    @PutMapping("/teachers/{teacherId}/status")
    public ResponseEntity<SchoolAdminDashboardDto> updateTeacherStatus(
            @PathVariable UUID teacherId,
            @RequestBody SchoolAdminRequests.TeacherStatusUpdateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.updateTeacherStatus(currentUser.getId(), teacherId, request));
    }

    // ── Students ──────────────────────────────────────────────────────────────

    @GetMapping("/classes/{classId}/students")
    public ResponseEntity<List<SchoolStudent>> getStudentsInClass(
            @PathVariable UUID classId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.getStudentsInClass(currentUser.getId(), classId));
    }

    @PostMapping("/students")
    public ResponseEntity<Map<String, Object>> createStudent(
            @RequestBody SchoolAdminRequests.StudentCreateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.createStudent(currentUser.getId(), request));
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

    // ── Billing ───────────────────────────────────────────────────────────────

    @PostMapping("/billing/payment")
    public ResponseEntity<SchoolAdminDashboardDto> confirmSchoolPayment(
            @RequestBody SchoolAdminRequests.SchoolPaymentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.confirmSchoolPayment(currentUser.getId(), request));
    }

    @PutMapping("/billing/auto-renewal")
    public ResponseEntity<SchoolAdminDashboardDto> toggleAutoRenewal(
            @RequestBody SchoolAdminRequests.AutoRenewalUpdateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(schoolAdminService.toggleAutoRenewal(currentUser.getId(), request));
    }
}

