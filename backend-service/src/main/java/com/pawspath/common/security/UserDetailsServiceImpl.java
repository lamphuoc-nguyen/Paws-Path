package com.pawspath.common.security;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Try by email first, then by username to support student logins, then try UUID id
        var byEmailOrUsername = userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email));

        if (byEmailOrUsername.isPresent()) return byEmailOrUsername.get();

        try {
            java.util.UUID id = java.util.UUID.fromString(email);
            return userRepository.findById(id)
                    .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với id: " + email));
        } catch (Exception ex) {
            throw new UsernameNotFoundException("Không tìm thấy người dùng với email/username/id: " + email);
        }
    }
}
