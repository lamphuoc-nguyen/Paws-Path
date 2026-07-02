package com.pawspath.features.earth.dto;

import com.pawspath.features.earth.entity.TargetType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeoTargetDto {
    private TargetType targetType;
    private UUID targetId;
}
