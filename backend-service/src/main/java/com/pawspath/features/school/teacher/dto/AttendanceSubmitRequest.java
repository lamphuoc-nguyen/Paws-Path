package com.pawspath.features.school.teacher.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class AttendanceSubmitRequest {
    private LocalDate date;
    private List<StudentAttendanceDto> students;
}

