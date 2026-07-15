package com.pawspath.features.user.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgressResponseDTO {
    private int currentLevel;
    private int totalXp;
    private int xpRequiredForCurrentLevel;
    private int xpRequiredForNextLevel;
}
