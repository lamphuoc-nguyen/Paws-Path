package com.pawspath.features.school.admin.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class EnrolStudentRequest {
    private UUID studentId;
    private UUID classId;
    private String academicYear;
}

