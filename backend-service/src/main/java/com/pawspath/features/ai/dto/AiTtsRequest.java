package com.pawspath.features.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiTtsRequest(
        @NotBlank(message = "Text is required")
        @Size(max = 600, message = "Text must be at most 600 characters")
        String text,
        String lang,
        String emotion
) {}
