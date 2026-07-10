package com.pawspath.features.school.admin.dto;

import lombok.Data;

@Data
public class ClassUpdateRequest {
    private String name;   // optional
    private String grade;  // optional
}

