package com.pawspath.features.school.session.service;

import com.pawspath.features.school.session.dto.ClassSessionDto;
import com.pawspath.features.school.common.entity.ClassSession;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.repository.ClassSessionRepository;
import com.pawspath.features.school.common.repository.SchoolClassRepository;
import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import com.pawspath.features.school.session.dto.StudentLiveSessionDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class LiveSessionService {

    private final ClassSessionRepository sessionRepository;
    private final SchoolClassRepository classRepository;
    private final SchoolStudentRepository schoolStudentRepository;
    private final SimpMessagingTemplate messagingTemplate;

    // Cache: Class ID -> Last Known EarthSyncMessage (Object/String)
    // Used for Late Joiners
    private final Map<UUID, Object> lastKnownStateCache = new ConcurrentHashMap<>();
    
    // Cache: Class ID -> Last Activity Timestamp (used for heartbeat check)
    private final Map<UUID, LocalDateTime> lastActivityCache = new ConcurrentHashMap<>();

    @Transactional
    public ClassSessionDto startSession(UUID teacherId, UUID classId) {
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassOwnership(teacherId, schoolClass);

        ClassSession session = new ClassSession();
        session.setSchoolClass(schoolClass);
        session.setStatus("ACTIVE");
        session.setPresentationMode(true);

        session = sessionRepository.save(session);
        lastActivityCache.put(classId, LocalDateTime.now());

        // Students already on the map switch to following the teacher
        messagingTemplate.convertAndSend(presentationTopic(classId),
                Map.of("action", "SESSION_STARTED", "sessionId", String.valueOf(session.getId())));

        return ClassSessionDto.builder()
                .id(session.getId())
                .classId(classId)
                .status(session.getStatus())
                .isPresentationMode(session.isPresentationMode())
                .startedAt(session.getStartedAt())
                .build();
    }

    @Transactional
    public void endSession(UUID teacherId, UUID classId) {
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassOwnership(teacherId, schoolClass);

        // A PAUSED session (the teacher's socket dropped) ends too, or students keep waiting for it
        for (String status : List.of("ACTIVE", "PAUSED")) {
            for (ClassSession session : sessionRepository.findBySchoolClassIdAndStatus(classId, status)) {
                session.setStatus("ENDED");
                session.setEndedAt(LocalDateTime.now());
                sessionRepository.save(session);
            }
        }

        // Cleanup cache immediately
        cleanupCache(classId);

        // Followers leave follow mode (sent even with no active session, so stale followers leave too)
        messagingTemplate.convertAndSend(presentationTopic(classId), Map.of("action", "SESSION_ENDED"));
    }

    private static String presentationTopic(UUID classId) {
        return "/topic/classes/" + classId + "/presentation";
    }

    @Transactional
    public void updateLastKnownState(UUID classId, Object payload) {
        lastKnownStateCache.put(classId, payload);
        lastActivityCache.put(classId, LocalDateTime.now());
        
        // Resume logic: if session is PAUSED, the teacher has returned
        List<ClassSession> pausedSessions = sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED");
        if (!pausedSessions.isEmpty()) {
            log.info("Teacher resumed session for class {}", classId);
            for (ClassSession session : pausedSessions) {
                session.setStatus("ACTIVE");
                sessionRepository.save(session);
            }
            // Broadcast RESUMED event
            messagingTemplate.convertAndSend("/topic/classes/" + classId + "/presentation", 
                    Map.of("action", "TEACHER_RESUMED"));
        }
    }


    public Object getLastKnownState(UUID classId) {
        return lastKnownStateCache.get(classId);
    }

    private void cleanupCache(UUID classId) {
        lastKnownStateCache.remove(classId);
        lastActivityCache.remove(classId);
        log.info("Cleaned up cache for class {}", classId);
    }

    @Transactional
    public void handleTeacherDisconnect(UUID classId) {
        log.warn("Teacher disconnected from class {}. Pausing session.", classId);
        // Update DB status to PAUSED atomically
        List<ClassSession> activeSessions = sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE");
        for (ClassSession session : activeSessions) {
            session.setStatus("PAUSED");
            sessionRepository.save(session);
        }
        // Broadcast disconnect to students after DB is committed
        messagingTemplate.convertAndSend("/topic/classes/" + classId + "/presentation",
                Map.of("action", "TEACHER_DISCONNECTED"));
    }

    // ── Scheduled Job for Orphan Sessions ────────────────────────────────────
    
    // Check every 30 seconds for dead sessions (no heartbeat for 2 minutes)
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void cleanupOrphanSessions() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(2);
        
        for (Map.Entry<UUID, LocalDateTime> entry : lastActivityCache.entrySet()) {
            UUID classId = entry.getKey();
            LocalDateTime lastActive = entry.getValue();
            
            if (lastActive.isBefore(cutoff)) {
                log.warn("Session for class {} is dead (no activity for 2 mins). Cleaning up.", classId);
                handleTeacherDisconnect(classId);
                cleanupCache(classId);
            }
        }
        
        // Also cleanup DB sessions that might have been stuck in ACTIVE for a very long time (> 12 hours)
        LocalDateTime dbCutoff = LocalDateTime.now().minusHours(12);
        List<ClassSession> stuckSessions = sessionRepository.findByStatusAndStartedAtBefore("ACTIVE", dbCutoff);
        for (ClassSession session : stuckSessions) {
            session.setStatus("ENDED");
            session.setEndedAt(LocalDateTime.now());
            sessionRepository.save(session);
            cleanupCache(session.getSchoolClass().getId());
        }
    }

    private void verifyClassOwnership(UUID teacherId, SchoolClass schoolClass) {
        if (!schoolClass.getTeacher().getId().equals(teacherId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Teacher does not own class " + schoolClass.getId());
        }
    }

    public ClassSessionDto getActiveSession(UUID teacherId, UUID classId) {
        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
        verifyClassOwnership(teacherId, schoolClass);

        // A PAUSED session (the teacher's socket dropped) is still running: the teacher can go back
        // to it or end it, instead of starting a second one
        List<ClassSession> running = sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE");
        if (running.isEmpty()) {
            running = sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED");
        }
        if (running.isEmpty()) {
            return null;
        }
        ClassSession session = running.get(0);
        return ClassSessionDto.builder()
                .id(session.getId())
                .classId(classId)
                .status(session.getStatus())
                .isPresentationMode(session.isPresentationMode())
                .startedAt(session.getStartedAt())
                .build();
    }

    /**
     * The student's class and its running session (ACTIVE first, then PAUSED), or empty when the
     * student is not enrolled in a class. A class with no running session has a null session.
     */
    @Transactional(readOnly = true)
    public java.util.Optional<StudentLiveSessionDto> getLiveSessionForStudent(UUID studentId) {
        return schoolStudentRepository.findByStudentId(studentId)
                .filter(ss -> ss.getSchoolClass() != null)
                .map(ss -> {
                    UUID classId = ss.getSchoolClass().getId();
                    List<ClassSession> running = sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE");
                    if (running.isEmpty()) {
                        running = sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED");
                    }
                    ClassSession session = running.isEmpty() ? null : running.get(0);
                    return StudentLiveSessionDto.builder()
                            .classId(classId)
                            .sessionId(session == null ? null : session.getId())
                            .status(session == null ? null : session.getStatus())
                            .build();
                });
    }

    public ClassSessionDto getSessionById(UUID sessionId) {
        ClassSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Session not found"));
        return ClassSessionDto.builder()
                .id(session.getId())
                .classId(session.getSchoolClass().getId())
                .status(session.getStatus())
                .isPresentationMode(session.isPresentationMode())
                .startedAt(session.getStartedAt())
                .endedAt(session.getEndedAt())
                .build();
    }
}

