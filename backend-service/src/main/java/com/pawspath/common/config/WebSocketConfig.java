package com.pawspath.common.config;

import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.school.session.service.WebSocketAuthorizationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.security.Principal;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
@Slf4j
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;
    private final WebSocketAuthorizationService wsAuthorizationService;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
        // Thread pool for fan-out/broadcast (load tested: 2000 connections)
        registry.configureBrokerChannel()
                .taskExecutor()
                .corePoolSize(8)
                .maxPoolSize(16)
                .queueCapacity(2000);
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) return message;

                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    handleConnect(accessor);
                } else if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                    handleSubscribe(accessor);
                }
                return message;
            }
        });
    }

    // Kênh được phép SUBSCRIBE: /topic/classes/{id}/presentation (broadcast) và
    // /app/classes/{id}/presentation (@SubscribeMapping trả state cho người vào muộn).
    private static final Pattern CLASS_PRESENTATION_DESTINATION =
            Pattern.compile("^/(?:topic|app)/classes/([^/]+)/presentation$");

    private void handleConnect(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("No Authorization header provided during WebSocket CONNECT");
            throw new MessageDeliveryException("Authentication required");
        }

        String token = authHeader.substring(7);
        if (!jwtUtil.isAccessToken(token)) {
            log.warn("Invalid JWT token during WebSocket CONNECT");
            throw new MessageDeliveryException("Invalid token");
        }

        String subject = jwtUtil.extractSubject(token);
        UserDetails userDetails = userDetailsService.loadUserByUsername(subject);
        if (!userDetails.isEnabled()) {
            log.warn("Disabled user {} attempted WebSocket CONNECT", subject);
            throw new MessageDeliveryException("Account disabled");
        }

        // Chỉ gắn user vào session STOMP — không set SecurityContextHolder vì thread
        // inbound là thread pool dùng chung, context sẽ rò sang message của người khác.
        accessor.setUser(new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
        log.info("WebSocket authenticated user: {}", subject);
    }

    private void handleSubscribe(StompHeaderAccessor accessor) {
        Principal principal = accessor.getUser();
        if (!(principal instanceof UsernamePasswordAuthenticationToken token)
                || !(token.getPrincipal() instanceof User user)) {
            throw new MessageDeliveryException("Authentication required");
        }

        String destination = accessor.getDestination();
        Matcher matcher = destination == null ? null : CLASS_PRESENTATION_DESTINATION.matcher(destination);
        if (matcher == null || !matcher.matches()) {
            log.warn("User {} attempted to subscribe to unknown destination {}", user.getId(), destination);
            throw new MessageDeliveryException("Subscription not allowed");
        }

        UUID classId;
        try {
            classId = UUID.fromString(matcher.group(1));
        } catch (IllegalArgumentException e) {
            log.warn("Invalid classId in subscription destination: {}", destination);
            throw new MessageDeliveryException("Subscription not allowed");
        }

        boolean allowed = switch (user.getRole()) {
            case TEACHER -> wsAuthorizationService.teacherOwnsClass(user.getId(), classId);
            case STUDENT -> wsAuthorizationService.studentBelongsToClass(user.getId(), classId);
            default -> false;
        };
        if (!allowed) {
            log.warn("User {} ({}) attempted to subscribe to class {} without permission",
                    user.getId(), user.getRole(), classId);
            throw new MessageDeliveryException("Not allowed to subscribe to this class");
        }
    }

    @Override
    public void configureClientOutboundChannel(ChannelRegistration registration) {
        registration.taskExecutor()
                .corePoolSize(8)
                .maxPoolSize(16)
                .queueCapacity(2000);
    }
}

