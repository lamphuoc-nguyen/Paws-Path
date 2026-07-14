package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DiscoveryRequestDTO {
    @NotBlank(message = "Province ID must not be blank")
    private String provinceId;

    @NotBlank(message = "Interactable ID must not be blank")
    private String interactableId;
}
