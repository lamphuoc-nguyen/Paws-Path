package com.pawspath.features.school.teacher.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class TeacherStudentDto {
    private UUID id;             // Student User ID
    private String fullName;
    private String username;
    private Integer birthYear;
    private String grade;
    private String status;
    private Integer progress;
    private String recentActivity;
}
