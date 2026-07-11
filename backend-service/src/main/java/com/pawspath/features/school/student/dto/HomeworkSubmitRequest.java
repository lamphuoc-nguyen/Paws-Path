package com.pawspath.features.school.student.dto;

import lombok.Data;

@Data
public class HomeworkSubmitRequest {
    private Double score; // In reality, this might be calculated by backend for quizzes, or submitted for explores.
}

