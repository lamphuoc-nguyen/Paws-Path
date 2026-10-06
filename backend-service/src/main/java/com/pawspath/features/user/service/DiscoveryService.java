package com.pawspath.features.user.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserDiscovery;
import com.pawspath.features.user.exception.AlreadyDiscoveredException;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import com.pawspath.features.school.session.service.ClassActivityLogger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DiscoveryService {

    private final UserDiscoveryRepository userDiscoveryRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;
    private final UserRepository userRepository;
    private final com.pawspath.features.earth.repository.ProvinceRepository provinceRepository;
    private final ClassActivityLogger classActivityLogger;

    private static final int DEFAULT_TOTAL_INTERACTABLES = 5;

    /**
     * Records a new discovery for a user and grants XP if successful.
     * Throws AlreadyDiscoveredException if the discovery was already made.
     */
    @Transactional
    public ProgressResponseDTO recordDiscovery(UUID userId, String provinceId, String interactableId) {
        if (provinceRepository.findBySlug(provinceId).isEmpty()) {
            throw com.pawspath.common.exception.AppException.badRequest("Unknown province: " + provinceId);
        }
        if (userDiscoveryRepository.existsByUserIdAndProvinceIdAndInteractableId(userId, provinceId, interactableId)) {
            throw new AlreadyDiscoveredException("User has already discovered interactable " + interactableId + " in province " + provinceId);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        UserDiscovery discovery = UserDiscovery.builder()
                .user(user)
                .provinceId(provinceId)
                .interactableId(interactableId)
                .build();

        userDiscoveryRepository.save(discovery);
        log.info("Recorded new discovery for user {} in province {} for interactable {}", userId, provinceId, interactableId);

        // Assume 50 XP per discovery as requested
        ProgressResponseDTO progress = userProgressService.addXp(userId, 50);
        coinService.earnForXp(userId, CoinService.REASON_DISCOVERY, provinceId + ":" + interactableId, 50);
        classActivityLogger.logIfInLiveSession(userId, ClassActivityLogger.DISCOVERY, provinceId + ":" + interactableId);
        return progress;
    }

    /**
     * Retrieves bulk province progress for a user.
     */
    @Transactional(readOnly = true)
    public java.util.List<com.pawspath.features.user.dto.ProvinceProgressDTO> getAllProvincesProgress(UUID userId) {
        // Fetch user discoveries count grouped by province
        java.util.List<Object[]> discoveriesList = userDiscoveryRepository.countDiscoveriesPerProvinceForUser(userId);
        
        java.util.Map<String, Integer> userDiscoveriesMap = discoveriesList.stream()
                .collect(java.util.stream.Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).intValue()
                ));

        // Fetch master list of all provinces
        java.util.List<String> allProvinceSlugs = provinceRepository.findAllProvinceSlugs();

        // Construct and return the DTO list
        return allProvinceSlugs.stream()
                .map(slug -> {
                    int currentDiscoveries = userDiscoveriesMap.getOrDefault(slug, 0);
                    int totalInteractables = DEFAULT_TOTAL_INTERACTABLES; // Defaulting to 5 for now
                    boolean isCompleted = currentDiscoveries >= totalInteractables;

                    return com.pawspath.features.user.dto.ProvinceProgressDTO.builder()
                            .provinceId(slug)
                            .currentDiscoveries(currentDiscoveries)
                            .totalInteractables(totalInteractables)
                            .isCompleted(isCompleted)
                            .build();
                })
                .collect(java.util.stream.Collectors.toList());
    }
}
