package com.pawspath.features.earth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProvinceDto {
    private UUID id;
    private String code;
    private String name;
    private String slug;
    private Double centerLat;
    private Double centerLng;
    private String boundingBox;
    private String mapLayerId;
    private Long population;
}