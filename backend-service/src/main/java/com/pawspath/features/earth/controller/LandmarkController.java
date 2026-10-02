package com.pawspath.features.earth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.dto.LandmarkDtos;
import com.pawspath.features.earth.repository.LandmarkRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

/**
 * Public (no JWT, under /api/earth/**) landmark data for the 3D globe.
 * The data is static seed data, so responses are cacheable for a day.
 */
@RestController
@RequestMapping("/api/earth/landmarks")
@Tag(name = "Earth Landmarks", description = "Iconic landmark per country")
@RequiredArgsConstructor
public class LandmarkController {

    private static final CacheControl CACHE = CacheControl.maxAge(Duration.ofDays(1)).cachePublic();

    private final LandmarkRepository landmarkRepository;

    @Operation(summary = "All landmarks (light payload for map markers)")
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<LandmarkDtos.Summary>>> list() {
        List<LandmarkDtos.Summary> body = landmarkRepository.findAllByOrderByCountryNameEnAsc().stream()
                .map(LandmarkDtos.Summary::of)
                .toList();
        return ResponseEntity.ok().cacheControl(CACHE).body(ApiResponse.ok(body));
    }

    @Operation(summary = "One landmark with description, photo and attribution")
    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<LandmarkDtos.Detail>> detail(@PathVariable UUID id) {
        LandmarkDtos.Detail body = landmarkRepository.findById(id)
                .map(LandmarkDtos.Detail::of)
                .orElseThrow(() -> AppException.notFound("Landmark not found"));
        return ResponseEntity.ok().cacheControl(CACHE).body(ApiResponse.ok(body));
    }
}
