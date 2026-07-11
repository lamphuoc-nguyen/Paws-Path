package com.pawspath.features.school.teacher.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class StudentAttendanceDto {
    private UUID studentId;
    private String status; // PRESENT, ABSENT_EXCUSED, ABSENT_UNEXCUSED
}

