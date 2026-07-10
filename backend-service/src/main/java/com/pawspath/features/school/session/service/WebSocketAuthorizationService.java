package com.pawspath.features.school.session.service;

import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Encapsulates WebSocket-level authorization checks for the school feature.
 * Injected into WebSocketConfig to avoid direct repository access from the common config layer.
 */
@Service
@RequiredArgsConstructor
public class WebSocketAuthorizationService {

    private final SchoolStudentRepository schoolStudentRepository;

    /**
     * Returns true if the given student belongs to the given class.
     */
    public boolean studentBelongsToClass(UUID studentId, UUID classId) {
        return schoolStudentRepository.findByStudentId(studentId)
                .map(ss -> ss.getSchoolClass().getId().equals(classId))
                .orElse(false);
    }
}

