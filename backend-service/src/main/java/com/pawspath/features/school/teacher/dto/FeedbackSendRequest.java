package com.pawspath.features.school.teacher.dto;

import lombok.Data;

@Data
public class FeedbackSendRequest {
    private String type; // KUDOS, REMINDER
    private String message;
}

