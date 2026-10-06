package com.pawspath.features.school.session.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * A student's class and its live session, so the student's map knows which class channel to
 * follow. {@code sessionId} and {@code status} are null when no session is running.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentLiveSessionDto {
    private UUID classId;
    private UUID sessionId;
    // ACTIVE or PAUSED (teacher briefly disconnected), null when no session is running
    private String status;
}
