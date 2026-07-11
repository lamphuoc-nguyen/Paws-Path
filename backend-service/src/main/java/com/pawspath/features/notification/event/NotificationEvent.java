package com.pawspath.features.notification.event;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
public class NotificationEvent {
    private UUID recipientId;       // Student ID (or Parent ID in the future)
    private NotificationType type;
    private String title;
    private String body;
    private Map<String, String> metadata;
    private Instant createdAt;
}
