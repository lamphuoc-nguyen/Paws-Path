package com.pawspath.features.school.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassSummaryDto {
    private UUID id;
    private String name;
    private String grade;
    private String academicYear;
    private int studentCount;
}

