package com.pawspath.features.school.admin.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class SchoolAdminDashboardDto {

    private SchoolProfileDto profile;
    private SchoolBillingDto billing;
    private SchoolStatsDto stats;
    private List<GradeGroupDto> gradeGroups;
    private List<SchoolTeacherDto> teachers;
    private List<SchoolStudentDto> students;
    private List<SchoolAdminDto> admins;
    private List<ClassAccountRowDto> recentClassAccounts;

    @Data
    @Builder
    public static class SchoolProfileDto {
        private UUID id;
        private String schoolName;
        private String schoolEmail;
        private String schoolAddress;
        private String contactPerson;
        private String phone;
    }

    @Data
    @Builder
    public static class SchoolBillingDto {
        private String currentPlan;
        private String status;
        private String nextRenewal;
        private boolean autoRenewal;
    }

    @Data
    @Builder
    public static class SchoolStatsDto {
        private int totalStudents;
        private int totalClasses;
        private int activeReports;
        private String averageInteractionHours;
        private int taskCompletionRate;
        private String mostActiveClass;
    }

    @Data
    @Builder
    public static class GradeGroupDto {
        private String grade;
        private List<SchoolClassDto> classes;
    }

    @Data
    @Builder
    public static class SchoolClassDto {
        private UUID id;
        private String name;
        private String grade;
        private UUID teacherId;
        private int studentCount;
    }

    @Data
    @Builder
    public static class SchoolTeacherDto {
        private UUID id;
        private String name;
        private String email;
        private String assigned;
        private String status; // "Active" | "Not Activated"
    }

    @Data
    @Builder
    public static class SchoolStudentDto {
        private UUID id;
        private String name;
        private String username;
        private String className;
        private String linkedParent;
        private String recentActivity;
        private String status; // "Active" | "Inactive"
    }

    @Data
    @Builder
    public static class SchoolAdminDto {
        private UUID id;
        private String fullName;
        private String email;
        private String role;
        private boolean removable;
    }

    @Data
    @Builder
    public static class ClassAccountRowDto {
        private UUID id;
        private String fullName;
        private String role;
        private String parentLinkCode;
    }
}
