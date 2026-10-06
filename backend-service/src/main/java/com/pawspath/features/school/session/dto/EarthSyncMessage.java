package com.pawspath.features.school.session.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EarthSyncMessage {

    private UUID sessionId;
    
    // CAMERA_MOVE, TARGET_CLICK, PANEL_OPEN
    private String action;
    
    private CameraPosition cameraPosition;
    
    // Optional, e.g., "animal", "panda"
    private String targetType;
    private String targetSlug;
    
    // For LERP calculation on frontend (Jitter handling)
    private long timestamp;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CameraPosition {
        private double lat;
        private double lng;
        private double altitude;
        private double pitch;
        private double heading;
        // Map zoom level as the web map uses it (altitude stays for other clients)
        private double zoom;
    }
}

