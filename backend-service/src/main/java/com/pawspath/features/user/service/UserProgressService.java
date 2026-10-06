package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserProgressService {

    private final UserRepository userRepository;
    private final ParentStudentLinkRepository linkRepository;

    // Static Leveling Curve mapping Level -> Cumulative XP required to reach that level
    private static final Map<Integer, Integer> LEVELING_CURVE = Map.ofEntries(
            Map.entry(1, 0),
            Map.entry(2, 100),
            Map.entry(3, 250),
            Map.entry(4, 500),
            Map.entry(5, 1000),
            Map.entry(6, 1750),
            Map.entry(7, 2750),
            Map.entry(8, 4000),
            Map.entry(9, 5500),
            Map.entry(10, 7500)
    );

    private static final int MAX_LEVEL = 10;

    /**
     * Retrieves the current progress for a user.
     */
    public ProgressResponseDTO getProgress(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        return buildProgressResponse(user);
    }

    /** A linked child's level and XP, for their parent's dashboard (403 for anyone else's child). */
    public ProgressResponseDTO getProgressForParent(UUID parentId, UUID studentId) {
        if (!linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, studentId, "ACTIVE")) {
            throw AppException.forbidden("You can only see your own children's progress");
        }
        return getProgress(studentId);
    }

    /**
     * Adds XP to a user and handles logic for leveling up, including multi-level jumps.
     *
     * @param userId  the UUID of the user
     * @param xpToAdd the amount of XP to add
     * @return the updated ProgressResponseDTO
     */
    @Transactional
    public ProgressResponseDTO addXp(UUID userId, int xpToAdd) {
        if (xpToAdd <= 0) {
            return getProgress(userId); // Return current progress if no XP added
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        int newTotalXp = user.getTotalXp() + xpToAdd;
        int currentLevel = user.getCurrentLevel();

        // While loop to check for level ups (handles multi-level jumps if enough XP is awarded at once)
        while (currentLevel < MAX_LEVEL && newTotalXp >= getXpRequiredForLevel(currentLevel + 1)) {
            currentLevel++;
            log.info("User {} leveled up to level {}!", userId, currentLevel);
        }

        user.setTotalXp(newTotalXp);
        user.setCurrentLevel(currentLevel);

        user = userRepository.save(user);
        return buildProgressResponse(user);
    }

    private ProgressResponseDTO buildProgressResponse(User user) {
        return ProgressResponseDTO.builder()
                .currentLevel(user.getCurrentLevel())
                .totalXp(user.getTotalXp())
                .xpRequiredForCurrentLevel(getXpRequiredForCurrentLevel(user.getCurrentLevel()))
                .xpRequiredForNextLevel(getXpRequiredForNextLevel(user.getCurrentLevel()))
                .build();
    }

    /**
     * Helper to retrieve the cumulative XP required to reach a specific level.
     */
    public int getXpRequiredForLevel(int level) {
        if (level > MAX_LEVEL) {
            return LEVELING_CURVE.get(MAX_LEVEL);
        }
        return LEVELING_CURVE.getOrDefault(level, 0);
    }

    /**
     * Returns the cumulative XP required for the NEXT level based on the user's current level.
     */
    public int getXpRequiredForNextLevel(int currentLevel) {
        if (currentLevel >= MAX_LEVEL) {
            return -1; // Indicates max level has been reached
        }
        return getXpRequiredForLevel(currentLevel + 1);
    }

    /**
     * Returns the cumulative XP required for the CURRENT level.
     */
    public int getXpRequiredForCurrentLevel(int currentLevel) {
        return getXpRequiredForLevel(currentLevel);
    }
}
