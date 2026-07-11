package com.pawspath.features.notification.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class NotificationEventListener {

    @Async
    @EventListener
    public void handleNotificationEvent(NotificationEvent event) {
        // MOCK: This simulates sending a push notification to FCM/APNs.
        // In the future, this will be replaced with actual FCM integration.
        log.info("=========================================");
        log.info("MOCK NOTIFICATION SENT TO STUDENT/PARENT");
        log.info("Recipient: {}", event.getRecipientId());
        log.info("Type: {}", event.getType());
        log.info("Title: {}", event.getTitle());
        log.info("Body: {}", event.getBody());
        log.info("Metadata: {}", event.getMetadata());
        log.info("=========================================");
    }
}
