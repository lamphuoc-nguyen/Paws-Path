package com.pawspath.features.school.session.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.session.dto.ClassSessionDto;
import com.pawspath.features.school.common.entity.ClassSession;
import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.repository.ClassSessionRepository;
import com.pawspath.features.school.common.repository.SchoolClassRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LiveSessionServiceTest {

    @Mock private ClassSessionRepository sessionRepository;
    @Mock private SchoolClassRepository classRepository;
    @Mock private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private LiveSessionService service;

    private UUID teacherId;
    private UUID classId;
    private UUID otherTeacherId;
    private SchoolClass schoolClass;
    private User teacher;

    @BeforeEach
    void setUp() {
        teacherId      = UUID.randomUUID();
        otherTeacherId = UUID.randomUUID();
        classId        = UUID.randomUUID();

        teacher = new User();
        teacher.setId(teacherId);

        schoolClass = new SchoolClass();
        schoolClass.setId(classId);
        schoolClass.setTeacher(teacher);
    }

    // ── startSession ──────────────────────────────────────────────────────────

    @Test
    void startSession_createsActiveSession_whenTeacherOwnsClass() {
        ClassSession saved = new ClassSession();
        saved.setId(UUID.randomUUID());
        saved.setSchoolClass(schoolClass);
        saved.setStatus("ACTIVE");
        saved.setPresentationMode(true);

        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.save(any())).thenReturn(saved);

        ClassSessionDto result = service.startSession(teacherId, classId);

        assertThat(result.getStatus()).isEqualTo("ACTIVE");
        assertThat(result.getClassId()).isEqualTo(classId);
        assertThat(result.isPresentationMode()).isTrue();
        verify(sessionRepository).save(any(ClassSession.class));
    }

    @Test
    void startSession_throwsAccessDenied_whenTeacherDoesNotOwnClass() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        assertThatThrownBy(() -> service.startSession(otherTeacherId, classId))
                .isInstanceOf(AccessDeniedException.class);

        verify(sessionRepository, never()).save(any());
    }

    @Test
    void startSession_throwsIllegalArgument_whenClassNotFound() {
        when(classRepository.findById(classId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.startSession(teacherId, classId))
                .isInstanceOf(com.pawspath.common.exception.AppException.class)
                .hasMessageContaining("Class not found");
    }

    // ── endSession ────────────────────────────────────────────────────────────

    @Test
    void endSession_marksActiveSessionsAsEnded() {
        ClassSession active = new ClassSession();
        active.setStatus("ACTIVE");

        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE"))
                .thenReturn(List.of(active));

        service.endSession(teacherId, classId);

        assertThat(active.getStatus()).isEqualTo("ENDED");
        assertThat(active.getEndedAt()).isNotNull();
        verify(sessionRepository).save(active);
    }

    @Test
    void endSession_throwsAccessDenied_whenTeacherDoesNotOwnClass() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        assertThatThrownBy(() -> service.endSession(otherTeacherId, classId))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void endSession_doesNothing_whenNoActiveSessions() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE"))
                .thenReturn(Collections.emptyList());

        service.endSession(teacherId, classId);

        verify(sessionRepository, never()).save(any());
    }

    // ── lifecycle broadcasts (students on the map follow or stop following) ────

    @Test
    void startSession_broadcastsSessionStarted_withSessionId() {
        UUID sessionId = UUID.randomUUID();
        ClassSession saved = new ClassSession();
        saved.setId(sessionId);
        saved.setSchoolClass(schoolClass);

        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.save(any())).thenReturn(saved);

        service.startSession(teacherId, classId);

        verify(messagingTemplate).convertAndSend("/topic/classes/" + classId + "/presentation",
                (Object) java.util.Map.of("action", "SESSION_STARTED", "sessionId", sessionId.toString()));
    }

    @Test
    void startSession_doesNotBroadcast_whenTeacherDoesNotOwnClass() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));

        assertThatThrownBy(() -> service.startSession(otherTeacherId, classId))
                .isInstanceOf(AccessDeniedException.class);

        verify(messagingTemplate, never()).convertAndSend(any(String.class), any(Object.class));
    }

    @Test
    void endSession_broadcastsSessionEnded_andClearsLateJoinerState() {
        ClassSession active = new ClassSession();
        active.setStatus("ACTIVE");
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED")).thenReturn(Collections.emptyList());
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE")).thenReturn(List.of(active));
        service.updateLastKnownState(classId, "last camera");

        service.endSession(teacherId, classId);

        verify(messagingTemplate).convertAndSend("/topic/classes/" + classId + "/presentation",
                (Object) java.util.Map.of("action", "SESSION_ENDED"));
        assertThat(service.getLastKnownState(classId)).isNull();
    }

    @Test
    void endSession_stillBroadcastsSessionEnded_whenNoActiveSession() {
        when(classRepository.findById(classId)).thenReturn(Optional.of(schoolClass));
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE")).thenReturn(Collections.emptyList());

        service.endSession(teacherId, classId);

        verify(messagingTemplate).convertAndSend("/topic/classes/" + classId + "/presentation",
                (Object) java.util.Map.of("action", "SESSION_ENDED"));
    }

    // ── updateLastKnownState ──────────────────────────────────────────────────

    @Test
    void updateLastKnownState_updatesCache() {
        Object payload = new Object();
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED"))
                .thenReturn(Collections.emptyList());

        service.updateLastKnownState(classId, payload);

        assertThat(service.getLastKnownState(classId)).isSameAs(payload);
    }

    @Test
    void updateLastKnownState_resumesPausedSession_whenTeacherReturns() {
        ClassSession paused = new ClassSession();
        paused.setStatus("PAUSED");

        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "PAUSED"))
                .thenReturn(List.of(paused));

        service.updateLastKnownState(classId, "SYNC_DATA");

        assertThat(paused.getStatus()).isEqualTo("ACTIVE");
        verify(sessionRepository).save(paused);
        verify(messagingTemplate).convertAndSend(
                eq("/topic/classes/" + classId + "/presentation"),
                (Object) any());
    }

    // ── getLastKnownState ─────────────────────────────────────────────────────

    @Test
    void getLastKnownState_returnsNull_whenNothingCached() {
        assertThat(service.getLastKnownState(UUID.randomUUID())).isNull();
    }

    // ── handleTeacherDisconnect ───────────────────────────────────────────────

    @Test
    void handleTeacherDisconnect_pausesActiveSessionsAndBroadcasts() {
        ClassSession active = new ClassSession();
        active.setStatus("ACTIVE");

        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE"))
                .thenReturn(List.of(active));

        service.handleTeacherDisconnect(classId);

        assertThat(active.getStatus()).isEqualTo("PAUSED");
        verify(sessionRepository).save(active);
        ArgumentCaptor<Object> payloadCaptor = ArgumentCaptor.forClass(Object.class);
        verify(messagingTemplate).convertAndSend(
                eq("/topic/classes/" + classId + "/presentation"),
                payloadCaptor.capture());
        assertThat(payloadCaptor.getValue().toString()).contains("TEACHER_DISCONNECTED");
    }

    @Test
    void handleTeacherDisconnect_broadcastsEvenWithNoActiveSessions() {
        when(sessionRepository.findBySchoolClassIdAndStatus(classId, "ACTIVE"))
                .thenReturn(Collections.emptyList());

        service.handleTeacherDisconnect(classId);

        verify(messagingTemplate).convertAndSend(
                eq("/topic/classes/" + classId + "/presentation"),
                (Object) any());
        verify(sessionRepository, never()).save(any());
    }

    // ── cleanupOrphanSessions ─────────────────────────────────────────────────

    @Test
    void cleanupOrphanSessions_endsStuckDbSessions() {
        ClassSession stuckSession = new ClassSession();
        stuckSession.setSchoolClass(schoolClass);
        stuckSession.setStatus("ACTIVE");

        when(sessionRepository.findByStatusAndStartedAtBefore(eq("ACTIVE"), any(LocalDateTime.class)))
                .thenReturn(List.of(stuckSession));

        service.cleanupOrphanSessions();

        assertThat(stuckSession.getStatus()).isEqualTo("ENDED");
        assertThat(stuckSession.getEndedAt()).isNotNull();
        verify(sessionRepository).save(stuckSession);
    }
}


