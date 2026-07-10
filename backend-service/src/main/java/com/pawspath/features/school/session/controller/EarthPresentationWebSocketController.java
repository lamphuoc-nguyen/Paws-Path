package com.pawspath.features.school.session.controller;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.session.dto.EarthSyncMessage;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.teacher.service.ClassService;
import com.pawspath.features.school.session.service.LiveSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.annotation.SubscribeMapping;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

@Controller
@RequiredArgsConstructor
@Slf4j
public class EarthPresentationWebSocketController {

    private final LiveSessionService liveSessionService;
    private final ClassService classService;
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;
    
    // Track sessionId -> classId for disconnect handling
    private final Map<String, UUID> socketSessionToClassMap = new ConcurrentHashMap<>();


    /**
     * Called when a client (Student/Projector) subscribes to the presentation topic.
     * Used for the "Late Joiner Problem": returns the last known state immediately.
     */
    @SubscribeMapping("/classes/{classId}/presentation")
    public EarthSyncMessage handleSubscribe(@DestinationVariable UUID classId, SimpMessageHeaderAccessor headerAccessor) {
        log.info("Client subscribed to class presentation: {}", classId);
        
        Object lastState = liveSessionService.getLastKnownState(classId);
        if (lastState instanceof EarthSyncMessage) {
            return (EarthSyncMessage) lastState;
        }
        
        // Return an empty/default sync message if none exists
        EarthSyncMessage defaultMsg = new EarthSyncMessage();
        defaultMsg.setAction("NO_DATA_YET");
        return defaultMsg;
    }

    /**
     * Called when the Teacher sends a sync message (panning, clicking).
     * Secures the endpoint by checking the principal on EVERY message.
     */
    @MessageMapping("/classes/{classId}/sessions/sync")
    public void handleSync(
            @DestinationVariable UUID classId,
            EarthSyncMessage message,
            Authentication authentication,
            SimpMessageHeaderAccessor headerAccessor) {
        
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("Unauthorized attempt to sync class {}", classId);
            return; // Ignore message
        }
        
        // Per-Message Security Check
        User user = (User) authentication.getPrincipal();
        
        // Ensure user is a TEACHER
        if (user.getRole() != User.Role.TEACHER) {
            log.warn("User {} attempted to sync class {} but is not a TEACHER", user.getId(), classId);
            return;
        }
        
        // Ensure this teacher is the owner of the class
        SchoolClass schoolClass = classService.getClassById(classId);
        if (!schoolClass.getTeacher().getId().equals(user.getId())) {
            log.warn("Teacher {} attempted to sync class {} but is not the class owner", user.getId(), classId);
            return;
        }


        // Map socket session for disconnect handling
        socketSessionToClassMap.put(headerAccessor.getSessionId(), classId);

        // Update Cache
        liveSessionService.updateLastKnownState(classId, message);
        
        // Broadcast explicitly using SimpMessagingTemplate
        messagingTemplate.convertAndSend("/topic/classes/" + classId + "/presentation", message);
    }


    @EventListener
    public void onDisconnectEvent(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        UUID classId = socketSessionToClassMap.remove(sessionId);
        
        if (classId != null) {
            log.info("Teacher disconnected from WebSocket session {}. Triggering disconnect flow for class {}.", sessionId, classId);
            liveSessionService.handleTeacherDisconnect(classId);
        }
    }
}

