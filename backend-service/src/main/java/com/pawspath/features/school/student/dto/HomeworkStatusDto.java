package com.pawspath.features.school.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HomeworkStatusDto {
    private UUID homeworkId;
    private String title;
    private String type;
    private LocalDateTime dueDate;
    private String status;       // PENDING, SUBMITTED, GRADED
    private Double score;
    private LocalDateTime submittedAt;
}

