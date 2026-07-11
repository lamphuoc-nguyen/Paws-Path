package com.pawspath.features.school.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceReportDto {
    private UUID classId;
    private LocalDate date;
    private int presentCount;
    private int absentExcusedCount;
    private int absentUnexcusedCount;
    private int totalStudents;
}

