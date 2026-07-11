package com.pawspath.features.school.admin.dto;

import lombok.Data;

public class SchoolAdminRequests {

    @Data
    public static class TeacherCreateRequest {
        private String name;
        private String email;
        private String assigned;
    }

    @Data
    public static class TeacherStatusUpdateRequest {
        private String status; // "Active" | "Not Activated"
    }

    @Data
    public static class SchoolPaymentRequest {
        private String receiptFileName;
        private String note;
    }

    @Data
    public static class SchoolProfileUpdateRequest {
        private String schoolName;
        private String schoolEmail;
        private String schoolAddress;
        private String contactPerson;
        private String phone;
    }

    @Data
    public static class AutoRenewalUpdateRequest {
        private boolean autoRenewal;
    }

    @Data
    public static class StudentCreateRequest {
        private String fullName;
        private String className;
        private Integer birthYear;
    }
}
