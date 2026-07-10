package com.pawspath.features.school.teacher.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HomeworkCreateRequest {
    private String title;
    private String description;
    private String type; // QUIZ or EXPLORE
    private LocalDateTime dueDate;
}

