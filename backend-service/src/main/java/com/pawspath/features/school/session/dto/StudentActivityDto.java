package com.pawspath.features.school.session.dto;

import com.pawspath.features.school.common.entity.StudentEarthActivity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * One row of a student's map activity, for the teacher and parent endpoints. The entity's
 * relations are lazy (and open-in-view is off), so only their ids are read, never serialized.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentActivityDto {
    private UUID id;
    // Null for activity outside a live session
    private UUID sessionId;
    private UUID classId;
    private UUID studentId;
    private String actionType;
    private String targetSlug;
    private LocalDateTime occurredAt;

    public static StudentActivityDto from(StudentEarthActivity a) {
        return StudentActivityDto.builder()
                .id(a.getId())
                .sessionId(a.getSession() == null ? null : a.getSession().getId())
                .classId(a.getSchoolClass() == null ? null : a.getSchoolClass().getId())
                .studentId(a.getStudent().getId())
                .actionType(a.getActionType())
                .targetSlug(a.getTargetSlug())
                .occurredAt(a.getOccurredAt())
                .build();
    }
}
