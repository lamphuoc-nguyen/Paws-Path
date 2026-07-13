package com.pawspath.features.ai.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AiChatRequest(
        @NotEmpty
        @Size(max = 50)
        List<@Valid Message> messages
) {
    public record Message(
            @NotBlank
            @Pattern(regexp = "system|user|assistant")
            String role,

            @NotBlank
            @Size(max = 20_000)
            String content
    ) {
    }
}
