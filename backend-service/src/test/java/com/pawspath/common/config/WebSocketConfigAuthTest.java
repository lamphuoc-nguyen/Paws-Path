package com.pawspath.common.config;

import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.session.service.WebSocketAuthorizationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebSocketConfigAuthTest {

    private static final String SECRET = "test-secret-key-that-is-long-enough-for-hs256-signing";

    @Mock private UserDetailsService userDetailsService;
    @Mock private WebSocketAuthorizationService wsAuthorizationService;
    @Mock private MessageChannel channel;

    private final JwtUtil jwtUtil = new JwtUtil(SECRET, 60_000, 120_000);
    private ChannelInterceptor interceptor;
    private final UUID classId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        WebSocketConfig config = new WebSocketConfig(jwtUtil, userDetailsService, wsAuthorizationService);
        ChannelRegistration registration = mock(ChannelRegistration.class);
        config.configureClientInboundChannel(registration);
        ArgumentCaptor<ChannelInterceptor> captor = ArgumentCaptor.forClass(ChannelInterceptor.class);
        verify(registration).interceptors(captor.capture());
        interceptor = captor.getValue();
    }

    // ── CONNECT ───────────────────────────────────────────────────────────────

    @Test
    void connect_withoutToken_isRejected() {
        assertThatThrownBy(() -> interceptor.preSend(connect(null), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void connect_withRefreshToken_isRejected() {
        String refresh = jwtUtil.generateRefreshToken(UUID.randomUUID().toString());

        assertThatThrownBy(() -> interceptor.preSend(connect(refresh), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void connect_withDisabledUser_isRejected() {
        User user = user(User.Role.TEACHER);
        user.setActive(false);
        when(userDetailsService.loadUserByUsername(user.getId().toString())).thenReturn(user);

        assertThatThrownBy(() -> interceptor.preSend(connect(accessTokenFor(user)), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void connect_withValidAccessToken_setsUser() {
        User user = user(User.Role.STUDENT);
        when(userDetailsService.loadUserByUsername(user.getId().toString())).thenReturn(user);

        Message<?> result = interceptor.preSend(connect(accessTokenFor(user)), channel);

        Principal principal = StompHeaderAccessor.wrap(result).getUser();
        assertThat(principal).isInstanceOf(UsernamePasswordAuthenticationToken.class);
        assertThat(((UsernamePasswordAuthenticationToken) principal).getPrincipal()).isSameAs(user);
    }

    // ── SUBSCRIBE ─────────────────────────────────────────────────────────────

    @Test
    void subscribe_anonymous_isRejected() {
        assertThatThrownBy(() -> interceptor.preSend(subscribe(null, topic()), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void subscribe_enrolledStudent_isAllowed() {
        User student = user(User.Role.STUDENT);
        when(wsAuthorizationService.studentBelongsToClass(student.getId(), classId)).thenReturn(true);

        assertThat(interceptor.preSend(subscribe(student, topic()), channel)).isNotNull();
    }

    @Test
    void subscribe_studentOfAnotherClass_isRejected() {
        User student = user(User.Role.STUDENT);
        when(wsAuthorizationService.studentBelongsToClass(student.getId(), classId)).thenReturn(false);

        assertThatThrownBy(() -> interceptor.preSend(subscribe(student, topic()), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void subscribe_owningTeacher_isAllowed() {
        User teacher = user(User.Role.TEACHER);
        when(wsAuthorizationService.teacherOwnsClass(teacher.getId(), classId)).thenReturn(true);

        assertThat(interceptor.preSend(subscribe(teacher, topic()), channel)).isNotNull();
    }

    @Test
    void subscribe_otherTeacher_isRejected() {
        User teacher = user(User.Role.TEACHER);
        when(wsAuthorizationService.teacherOwnsClass(teacher.getId(), classId)).thenReturn(false);

        assertThatThrownBy(() -> interceptor.preSend(subscribe(teacher, topic()), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void subscribe_parent_isRejected() {
        User parent = user(User.Role.PARENT);

        assertThatThrownBy(() -> interceptor.preSend(subscribe(parent, topic()), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void subscribe_lateJoinerAppDestination_isChecked() {
        User student = user(User.Role.STUDENT);
        when(wsAuthorizationService.studentBelongsToClass(student.getId(), classId)).thenReturn(false);

        assertThatThrownBy(() -> interceptor.preSend(
                subscribe(student, "/app/classes/" + classId + "/presentation"), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void subscribe_unknownDestination_isRejected() {
        User teacher = user(User.Role.TEACHER);

        assertThatThrownBy(() -> interceptor.preSend(subscribe(teacher, "/topic/anything"), channel))
                .isInstanceOf(MessageDeliveryException.class);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String topic() {
        return "/topic/classes/" + classId + "/presentation";
    }

    private static User user(User.Role role) {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setRole(role);
        user.setActive(true);
        return user;
    }

    private String accessTokenFor(User user) {
        return jwtUtil.generateAccessToken(user.getId().toString(), Map.of("role", user.getRole().name()));
    }

    private static Message<byte[]> connect(String token) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        if (token != null) accessor.setNativeHeader("Authorization", "Bearer " + token);
        accessor.setLeaveMutable(true);
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }

    private static Message<byte[]> subscribe(User user, String destination) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setDestination(destination);
        if (user != null) {
            accessor.setUser(new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
        }
        accessor.setLeaveMutable(true);
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }
}
