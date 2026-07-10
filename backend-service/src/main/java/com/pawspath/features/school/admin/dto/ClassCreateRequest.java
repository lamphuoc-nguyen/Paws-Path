package com.pawspath.features.school.admin.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class ClassCreateRequest {
    private String name;
    private String grade;
    private String academicYear;
    private UUID teacherId;
}

