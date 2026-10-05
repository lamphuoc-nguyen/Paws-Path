package com.pawspath.common.security;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserDetailsServiceImplTest {

    @Mock private UserRepository userRepository;
    @InjectMocks private UserDetailsServiceImpl service;

    @Test
    void loadUserById_findsByIdOnly() {
        UUID id = UUID.randomUUID();
        User user = new User();
        user.setId(id);
        when(userRepository.findById(id)).thenReturn(Optional.of(user));

        assertThat(service.loadUserById(id.toString())).isSameAs(user);
        // A username equal to someone's UUID string must never be consulted
        verify(userRepository, never()).findByUsername(any());
        verify(userRepository, never()).findByEmail(any());
    }

    @Test
    void loadUserById_rejectsNonUuidSubject() {
        assertThatThrownBy(() -> service.loadUserById("someone@pawspath.com"))
                .isInstanceOf(UsernameNotFoundException.class);
    }

    @Test
    void loadUserById_rejectsUnknownId() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.loadUserById(id.toString()))
                .isInstanceOf(UsernameNotFoundException.class);
    }

    @Test
    void loadUserByUsername_doesNotAcceptUserId() {
        // Login is by email/username only; a raw user id is no longer a login identifier
        String id = UUID.randomUUID().toString();
        when(userRepository.findByEmail(id)).thenReturn(Optional.empty());
        when(userRepository.findByUsername(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.loadUserByUsername(id))
                .isInstanceOf(UsernameNotFoundException.class);
        verify(userRepository, never()).findById(any());
    }
}
