package com.pawspath.features.earth.controller;

import com.pawspath.features.earth.service.EarthGeographyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/geography")
@Tag(name = "Geography", description = "Public APIs for Geography Data")
@RequiredArgsConstructor
public class GeographyController {

    private final EarthGeographyService geographyService;

    @Operation(summary = "Get population density GeoJSON by province slug")
    @GetMapping(value = "/provinces/{slug}/population-density", produces = org.springframework.http.MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getProvincePopulationDensityBySlug(@PathVariable("slug") String slug) {
        String geoJson = geographyService.getPopulationDensityGeoJsonBySlug(slug);
        return ResponseEntity.ok(geoJson);
    }
}
