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
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.security.Principal;
import java.util.UUID;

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

    private void handleConnect(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtUtil.isValid(token)) {
                String subject = jwtUtil.extractSubject(token);
                UserDetails userDetails = userDetailsService.loadUserByUsername(subject);
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authentication);
                accessor.setUser(authentication);
                log.info("WebSocket authenticated user: {}", subject);
            } else {
                log.warn("Invalid JWT token during WebSocket CONNECT");
            }
        } else {
            log.warn("No Authorization header provided during WebSocket CONNECT");
        }
    }

    private void handleSubscribe(StompHeaderAccessor accessor) {
        String destination = accessor.getDestination();
        // Guard: only validate /topic/classes/{classId}/presentation subscriptions
        if (destination == null
                || !destination.startsWith("/topic/classes/")
                || !destination.endsWith("/presentation")) {
            return;
        }

        String[] parts = destination.split("/");
        if (parts.length != 5) return;

        UUID classId;
        try {
            classId = UUID.fromString(parts[3]);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid classId in subscription destination: {}", destination);
            return;
        }

        Principal principal = accessor.getUser();
        if (!(principal instanceof UsernamePasswordAuthenticationToken token)) return;
        if (!(token.getPrincipal() instanceof User user)) return;

        if (user.getRole() == User.Role.STUDENT) {
            boolean allowed = wsAuthorizationService.studentBelongsToClass(user.getId(), classId);
            if (!allowed) {
                log.warn("Student {} attempted to subscribe to class {} without permission", user.getId(), classId);
                throw new MessageDeliveryException("Student does not belong to this class");
            }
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

