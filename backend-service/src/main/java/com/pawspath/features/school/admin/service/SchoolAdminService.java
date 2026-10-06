package com.pawspath.features.school.admin.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.admin.dto.*;
import com.pawspath.features.school.teacher.dto.*;
import com.pawspath.features.school.student.dto.*;
import com.pawspath.features.school.session.dto.*;
import com.pawspath.features.school.common.entity.*;
import com.pawspath.features.school.common.repository.*;
import com.pawspath.features.subscription.repository.SubscriptionRepository;
import com.pawspath.features.subscription.service.SubscriptionService;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.StudentProfileRepository;
import com.pawspath.features.user.service.UserService;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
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
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;
    private final SubscriptionService subscriptionService;
    private final SubscriptionRepository subscriptionRepository;

    // ── School ────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public School getMySchool(UUID adminId) {
        return schoolRepository.findByOwnerId(adminId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.badRequest("No school found for this admin"));
    }

    // ── Dashboard & High Level Actions ────────────────────────────────────────

    @Transactional(readOnly = true)
    public SchoolAdminDashboardDto getDashboard(UUID adminId) {
        School school = verifySchoolOwnership(adminId);

        // 1. Profile
        SchoolAdminDashboardDto.SchoolProfileDto profile = SchoolAdminDashboardDto.SchoolProfileDto.builder()
                .id(school.getId())
                .schoolName(school.getName())
                .schoolEmail(school.getContactEmail())
                .schoolAddress(school.getAddress() != null ? school.getAddress() : "123 School St")
                .contactPerson("Admin")
                .phone(school.getContactPhone() != null ? school.getContactPhone() : "0123456789")
                .build();

        // 2. Billing (from the school's subscription, paid through VNPay)
        SchoolAdminDashboardDto.SchoolBillingDto billing = buildBilling(school);

        // 3. Classes and Students Data
        List<SchoolClass> classes = classRepository.findBySchoolId(school.getId());
        List<SchoolStudent> students = schoolStudentRepository.findBySchoolId(school.getId());

        SchoolAdminDashboardDto.SchoolStatsDto stats = SchoolAdminDashboardDto.SchoolStatsDto.builder()
                .totalClasses(classes.size())
                .totalStudents(students.size())
                .activeReports(0)
                .averageInteractionHours("10h")
                .taskCompletionRate(85)
                .mostActiveClass(classes.isEmpty() ? "N/A" : classes.get(0).getName())
                .build();

        // 4. Grade Groups
        Map<String, List<SchoolClass>> byGrade = classes.stream()
                .collect(Collectors.groupingBy(sc -> sc.getGrade() != null ? sc.getGrade() : "Other"));
        List<SchoolAdminDashboardDto.GradeGroupDto> gradeGroups = byGrade.entrySet().stream().map(e -> {
            List<SchoolAdminDashboardDto.SchoolClassDto> clsDtos = e.getValue().stream().map(sc -> {
                int count = schoolStudentRepository.findBySchoolClassId(sc.getId()).size();
                return SchoolAdminDashboardDto.SchoolClassDto.builder()
                        .id(sc.getId())
                        .name(sc.getName())
                        .grade(sc.getGrade())
                        .teacherId(sc.getTeacher() != null ? sc.getTeacher().getId() : null)
                        .studentCount(count)
                        .build();
            }).collect(Collectors.toList());
            return SchoolAdminDashboardDto.GradeGroupDto.builder().grade(e.getKey()).classes(clsDtos).build();
        }).collect(Collectors.toList());

        // 5. Teachers
        List<User> teachers = userRepository.findByManagedByIdAndRole(school.getId(), User.Role.TEACHER);
        List<SchoolAdminDashboardDto.SchoolTeacherDto> teacherDtos = teachers.stream().map(t -> {
            String assigned = classes.stream()
                    .filter(c -> c.getTeacher() != null && c.getTeacher().getId().equals(t.getId()))
                    .map(SchoolClass::getName)
                    .collect(Collectors.joining(", "));
            String tName = t.getProfile() != null && t.getProfile().getFullName() != null ? t.getProfile().getFullName() : (t.getUsername() != null ? t.getUsername() : t.getEmail());
            return SchoolAdminDashboardDto.SchoolTeacherDto.builder()
                    .id(t.getId())
                    .name(tName)
                    .email(t.getEmail())
                    .assigned(assigned.isEmpty() ? "None" : assigned)
                    .status(t.isActive() ? "Active" : "Not Activated")
                    .build();
        }).collect(Collectors.toList());

        // 6. Students
        List<SchoolAdminDashboardDto.SchoolStudentDto> studentDtos = students.stream().map(s -> {
            User stu = s.getStudent();
            String profileName = studentProfileRepository.findById(stu.getId())
                                    .map(com.pawspath.features.user.entity.StudentProfile::getFullName)
                                    .orElse(null);
            String fullName = profileName != null ? profileName : stu.getUsername();
            return SchoolAdminDashboardDto.SchoolStudentDto.builder()
                    .id(stu.getId())
                    .name(fullName)
                    .username(stu.getUsername())
                    .className(s.getSchoolClass() != null ? s.getSchoolClass().getName() : "None")
                    .linkedParent(stu.getManagedByType() != null && stu.getManagedByType().equals("PARENT") ? "Linked" : "No Parent")
                    .recentActivity("Active today")
                    .status(s.getStatus())
                    .build();
        }).collect(Collectors.toList());

        // 7. Admins
        List<User> admins = userRepository.findByManagedByIdAndRole(school.getId(), User.Role.SCHOOL_ADMIN);
        User owner = userRepository.findById(school.getOwnerId()).orElse(null);
        if (owner != null && admins.stream().noneMatch(a -> a.getId().equals(owner.getId()))) {
            admins.add(owner);
        }
        List<SchoolAdminDashboardDto.SchoolAdminDto> adminDtos = admins.stream().map(a -> {
            String aName = a.getProfile() != null && a.getProfile().getFullName() != null ? a.getProfile().getFullName() : a.getEmail();
            return SchoolAdminDashboardDto.SchoolAdminDto.builder()
                    .id(a.getId())
                    .fullName(aName)
                    .email(a.getEmail())
                    .role(a.getId().equals(school.getOwnerId()) ? "Owner" : "Admin")
                    .removable(!a.getId().equals(school.getOwnerId()))
                    .build();
        }).collect(Collectors.toList());

        List<SchoolAdminDashboardDto.ClassAccountRowDto> recentAccounts = new ArrayList<>();

        return SchoolAdminDashboardDto.builder()
                .profile(profile)
                .billing(billing)
                .stats(stats)
                .gradeGroups(gradeGroups)
                .teachers(teacherDtos)
                .students(studentDtos)
                .admins(adminDtos)
                .recentClassAccounts(recentAccounts)
                .build();
    }

    @Transactional
    public SchoolAdminDashboardDto createTeacher(UUID adminId, SchoolAdminRequests.TeacherCreateRequest request) {
        School school = verifySchoolOwnership(adminId);
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw com.pawspath.common.exception.AppException.badRequest("Email already exists");
        }

        User teacher = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode("Teacher123!"))
                .role(User.Role.TEACHER)
                .isActive(true)
                .mustChangePassword(false)
                .managedByType("SCHOOL")
                .managedById(school.getId())
                .consentGivenBy(adminId)
                .build();

        UserProfile profile = new UserProfile();
        profile.setUser(teacher);
        profile.setFullName(request.getName());
        teacher.setProfile(profile);

        userRepository.save(teacher);
        return getDashboard(adminId);
    }

    @Transactional
    public SchoolAdminDashboardDto updateTeacherStatus(UUID adminId, UUID teacherId, SchoolAdminRequests.TeacherStatusUpdateRequest request) {
        School school = verifySchoolOwnership(adminId);
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Teacher not found"));
        
        if (!school.getId().equals(teacher.getManagedById())) {
            throw new AccessDeniedException("Teacher does not belong to your school");
        }

        boolean active = "Active".equalsIgnoreCase(request.getStatus());
        teacher.setActive(active);
        if (!active) {
            // Thu hồi refresh token để giáo viên bị khoá không thể lấy token mới
            teacher.setRefreshTokenRevoked(true);
        }
        userRepository.save(teacher);
        return getDashboard(adminId);
    }

    @Transactional
    public SchoolAdminDashboardDto updateSchoolProfile(UUID adminId, SchoolAdminRequests.SchoolProfileUpdateRequest request) {
        School school = verifySchoolOwnership(adminId);
        school.setName(request.getSchoolName());
        school.setContactEmail(request.getSchoolEmail());
        school.setAddress(request.getSchoolAddress());
        school.setContactPhone(request.getPhone());
        schoolRepository.save(school);
        return getDashboard(adminId);
    }

    @Transactional
    public SchoolAdminDashboardDto toggleAutoRenewal(UUID adminId, SchoolAdminRequests.AutoRenewalUpdateRequest request) {
        School school = verifySchoolOwnership(adminId);
        // Stored preference only: VNPay payments are one-off, so nothing charges automatically yet
        subscriptionService.findCurrent(school.getId(), "SCHOOL").ifPresent(sub -> {
            sub.setAutoRenew(request.isAutoRenewal());
            subscriptionRepository.save(sub);
        });
        return getDashboard(adminId);
    }

    private SchoolAdminDashboardDto.SchoolBillingDto buildBilling(School school) {
        return subscriptionService.findCurrent(school.getId(), "SCHOOL")
                .map(sub -> SchoolAdminDashboardDto.SchoolBillingDto.builder()
                        .currentPlan(sub.getPlan().getCode())
                        .status("Active")
                        .nextRenewal(sub.getExpiredAt() != null ? sub.getExpiredAt().toLocalDate().toString() : "")
                        .autoRenewal(sub.isAutoRenew())
                        .build())
                .orElseGet(() -> SchoolAdminDashboardDto.SchoolBillingDto.builder()
                        .currentPlan("SCHOOL")
                        .status("Not Activated")
                        .nextRenewal("")
                        .autoRenewal(false)
                        .build());
    }

    @Transactional
    public SchoolAdminDashboardDto removeAdmin(UUID adminId, UUID targetAdminId) {
        School school = verifySchoolOwnership(adminId);
        if (school.getOwnerId().equals(targetAdminId)) {
            throw com.pawspath.common.exception.AppException.badRequest("Cannot remove the school owner");
        }
        User targetAdmin = userRepository.findById(targetAdminId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Admin not found"));
        
        if (!school.getId().equals(targetAdmin.getManagedById())) {
             throw new AccessDeniedException("Admin does not belong to your school");
        }
        userRepository.delete(targetAdmin);
        return getDashboard(adminId);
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
    public Map<String, Object> createStudent(UUID adminId, SchoolAdminRequests.StudentCreateRequest request) {
        School school = verifySchoolOwnership(adminId);
        
        // Find class
        List<SchoolClass> classes = classRepository.findBySchoolId(school.getId());
        SchoolClass schoolClass = classes.stream()
                .filter(c -> c.getName().equalsIgnoreCase(request.getClassName()))
                .findFirst()
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found: " + request.getClassName()));

        // Create user via UserService
        StudentCreateRequest userReq = new StudentCreateRequest();
        userReq.setFullName(request.getFullName());
        userReq.setBirthYear(request.getBirthYear() != null ? request.getBirthYear() : LocalDate.now().getYear() - 11);
        
        User admin = userRepository.findById(adminId).orElseThrow();
        StudentResponse studentResponse = userService.createStudent(userReq, admin.getEmail());

        // Enrol the student
        EnrolStudentRequest enrolReq = new EnrolStudentRequest();
        enrolReq.setStudentId(studentResponse.getId());
        enrolReq.setClassId(schoolClass.getId());
        enrolReq.setAcademicYear(schoolClass.getAcademicYear());
        enrolStudent(adminId, enrolReq);

        Map<String, Object> result = new HashMap<>();
        result.put("student", studentResponse);
        result.put("dashboard", getDashboard(adminId));

        return result;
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
