package com.pawspath.features.school.session.dto;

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
public class ClassSessionDto {
    private UUID id;
    private UUID classId;
    private String status;
    private boolean isPresentationMode;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
}

