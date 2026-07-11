package com.pawspath.features.school.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceSummaryDto {
    private LocalDate date;
    private String status; // PRESENT, ABSENT_EXCUSED, ABSENT_UNEXCUSED
}

