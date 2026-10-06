package com.pawspath.common.security;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    /** Login: email (Parent/Teacher/Admin) or username (Student). */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email))
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với email/username: " + email));
    }

    /**
     * JWT: subject luôn là UUID của user (AuthService.buildAuthResponse). Chỉ tra theo id —
     * không tra email/username, để username trùng chuỗi UUID không thể chiếm token người khác.
     */
    public User loadUserById(String subject) throws UsernameNotFoundException {
        UUID id;
        try {
            id = UUID.fromString(subject);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new UsernameNotFoundException("JWT subject không phải id hợp lệ: " + subject);
        }
        return userRepository.findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với id: " + subject));
    }
}
