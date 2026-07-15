package com.pawspath.features.user.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProvinceProgressDTO {
    private String provinceId;
    private int currentDiscoveries;
    private int totalInteractables;
    private boolean isCompleted;
}
