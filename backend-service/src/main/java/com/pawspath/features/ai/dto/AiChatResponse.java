package com.pawspath.features.ai.dto;

import com.pawspath.features.user.dto.ProgressResponseDTO;

/**
 * Mai's reply. {@code xpAwarded} is the XP her quiz just paid (0 otherwise); {@code progress} is the
 * player's progress after it (null when nothing was paid).
 */
public record AiChatResponse(String content, int xpAwarded, ProgressResponseDTO progress) {
}
