package com.pawspath.features.school.admin.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.admin.dto.*;
import com.pawspath.features.school.teacher.dto.*;
import com.pawspath.features.school.student.dto.*;
import com.pawspath.features.school.session.dto.*;
import com.pawspath.features.school.common.entity.*;
import com.pawspath.features.school.common.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SchoolAdminService {

    private final SchoolRepository schoolRepository;
    private final SchoolClassRepository classRepository;
    private final SchoolStudentRepository schoolStudentRepository;
    private final AttendanceRepository attendanceRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final HomeworkRepository homeworkRepository;
    private final HomeworkSubmissionRepository homeworkSubmissionRepository;
    private final UserRepository userRepository;

    // ── School ────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public School getMySchool(UUID adminId) {
        return schoolRepository.findByOwnerId(adminId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.badRequest("No school found for this admin"));
    }

    // ── Classes ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<ClassSummaryDto> getClasses(UUID adminId) {
        School school = verifySchoolOwnership(adminId);
        List<SchoolClass> classes = classRepository.findBySchoolId(school.getId());
        return classes.stream().map(sc -> {
            int count = schoolStudentRepository.findBySchoolClassId(sc.getId()).size();
            return ClassSummaryDto.builder()
                    .id(sc.getId())
                    .name(sc.getName())
                    .grade(sc.getGrade())
                    .academicYear(sc.getAcademicYear())
                    .studentCount(count)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public SchoolClass createClass(UUID adminId, ClassCreateRequest request) {
        School school = verifySchoolOwnership(adminId);
        User teacher = userRepository.findById(request.getTeacherId())
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Teacher not found"));
        if (teacher.getRole() != User.Role.TEACHER) {
            throw com.pawspath.common.exception.AppException.badRequest("Specified user is not a TEACHER");
        }

        SchoolClass schoolClass = new SchoolClass();
        schoolClass.setSchool(school);
        schoolClass.setTeacher(teacher);
        schoolClass.setName(request.getName());
        schoolClass.setGrade(request.getGrade());
        schoolClass.setAcademicYear(request.getAcademicYear());
        return classRepository.save(schoolClass);
    }

    @Transactional
    public SchoolClass updateClass(UUID adminId, UUID classId, ClassUpdateRequest request) {
        verifySchoolOwnership(adminId);
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);

        if (request.getName() != null) schoolClass.setName(request.getName());
        if (request.getGrade() != null) schoolClass.setGrade(request.getGrade());
        return classRepository.save(schoolClass);
    }

    @Transactional
    public void deleteClass(UUID adminId, UUID classId) {
        verifySchoolOwnership(adminId);
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);
        classRepository.delete(schoolClass);
        log.info("Admin {} deleted class {}", adminId, classId);
    }

    // ── Students ──────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<SchoolStudent> getStudentsInClass(UUID adminId, UUID classId) {
        verifySchoolOwnership(adminId);
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);
        return schoolStudentRepository.findBySchoolClassId(classId);
    }

    @Transactional
    public SchoolStudent enrolStudent(UUID adminId, EnrolStudentRequest request) {
        School school = verifySchoolOwnership(adminId);
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Student not found"));
        if (student.getRole() != User.Role.STUDENT) {
            throw com.pawspath.common.exception.AppException.badRequest("Specified user is not a STUDENT");
        }
        SchoolClass schoolClass = classRepository.findById(request.getClassId())
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);

        String academicYear = request.getAcademicYear() != null ? request.getAcademicYear() : schoolClass.getAcademicYear();
        
        java.util.Optional<SchoolStudent> existingOpt = schoolStudentRepository.findBySchoolIdAndStudentIdAndAcademicYear(
                school.getId(), student.getId(), academicYear
        );
        if (existingOpt.isPresent()) {
            SchoolStudent existing = existingOpt.get();
            existing.setSchoolClass(schoolClass);
            return schoolStudentRepository.save(existing);
        }

        SchoolStudent ss = new SchoolStudent();
        ss.setSchool(school);
        ss.setStudent(student);
        ss.setSchoolClass(schoolClass);
        ss.setAcademicYear(academicYear);
        ss.setStatus("ACTIVE");
        ss.setAccountOrigin("SCHOOL_CREATED");
        return schoolStudentRepository.save(ss);
    }

    @Transactional
    public void removeStudent(UUID adminId, UUID studentId) {
        School school = verifySchoolOwnership(adminId);
        schoolStudentRepository.deleteByStudentIdAndSchoolId(studentId, school.getId());
        log.info("Admin {} removed student {} from school {}", adminId, studentId, school.getId());
    }

    // ── Reports ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceReportDto> getAttendanceReport(UUID adminId, UUID classId, LocalDate from, LocalDate to) {
        verifySchoolOwnership(adminId);
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);

        List<Attendance> attendances = attendanceRepository.findBySchoolClassIdAndDateBetween(classId, from, to);
        int totalStudents = schoolStudentRepository.findBySchoolClassId(classId).size();

        return attendances.stream().map(att -> {
            List<AttendanceRecord> records = attendanceRecordRepository.findByAttendanceId(att.getId());
            long present = records.stream().filter(r -> "PRESENT".equals(r.getStatus())).count();
            long excused = records.stream().filter(r -> "ABSENT_EXCUSED".equals(r.getStatus())).count();
            long unexcused = records.stream().filter(r -> "ABSENT_UNEXCUSED".equals(r.getStatus())).count();
            return AttendanceReportDto.builder()
                    .classId(classId)
                    .date(att.getDate())
                    .presentCount((int) present)
                    .absentExcusedCount((int) excused)
                    .absentUnexcusedCount((int) unexcused)
                    .totalStudents(totalStudents)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getHomeworkReport(UUID adminId, UUID classId) {
        verifySchoolOwnership(adminId);
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassBelongsToSchool(adminId, schoolClass);

        List<Homework> homeworks = homeworkRepository.findBySchoolClassId(classId);
        List<Map<String, Object>> report = new ArrayList<>();
        for (Homework hw : homeworks) {
            List<HomeworkSubmission> subs = homeworkSubmissionRepository.findByHomeworkId(hw.getId());
            long submitted = subs.stream().filter(s -> !"PENDING".equals(s.getStatus())).count();
            report.add(Map.of(
                    "homeworkId", hw.getId(),
                    "title", hw.getTitle(),
                    "totalStudents", subs.size(),
                    "submittedCount", submitted,
                    "pendingCount", subs.size() - submitted
            ));
        }
        return Map.of("classId", classId, "homeworks", report);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private School verifySchoolOwnership(UUID adminId) {
        return schoolRepository.findByOwnerId(adminId)
                .orElseThrow(() -> new AccessDeniedException("Admin does not own any school"));
    }

    private void verifyClassBelongsToSchool(UUID adminId, SchoolClass schoolClass) {
        School school = verifySchoolOwnership(adminId);
        if (!schoolClass.getSchool().getId().equals(school.getId())) {
            throw new AccessDeniedException("Class does not belong to admin's school");
        }
    }
}

