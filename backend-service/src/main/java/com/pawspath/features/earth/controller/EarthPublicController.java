package com.pawspath.features.earth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.service.EarthGeoDataService;
import com.pawspath.features.earth.service.EarthGeographyService;
import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.dto.ProvinceDto;
import com.pawspath.features.earth.dto.ProvinceDetailsDto;
import com.pawspath.features.earth.dto.SpeciesReasonDto;
import com.pawspath.features.earth.repository.SpeciesReasonRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/earth")
@Tag(name = "Earth Public", description = "Public APIs for Earth 3D Map")
@RequiredArgsConstructor
public class EarthPublicController {

    private final EarthGeographyService geographyService;
    private final EarthGeoDataService geoDataService;
    private final SpeciesReasonRepository speciesReasonRepository;

    // ── Navigation ─────────────────────────────────────────────────────────────

    @Operation(summary = "Lấy danh sách các châu lục")
    @GetMapping("/continents")
    public ResponseEntity<ApiResponse<List<Continent>>> getContinents() {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geographyService.getAllContinents()));
    }

    @Operation(summary = "Lấy dữ liệu GeoJSON của các quốc gia trong một châu lục")
    @GetMapping(value = "/continents/{slug}/countries/geojson", produces = "application/json")
    public ResponseEntity<String> getCountriesGeoJsonByContinent(@PathVariable String slug) {
        return ResponseEntity.ok(geographyService.getCountriesGeoJsonByContinentSlug(slug));
    }

    @Operation(summary = "Lấy danh sách tỉnh/bang trong một quốc gia")
    @GetMapping("/countries/{slug}/provinces")
    public ResponseEntity<ApiResponse<List<ProvinceDto>>> getProvinces(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geographyService.getProvincesByCountrySlug(slug)));
    }

    @Operation(summary = "Lấy dữ liệu GeoJSON của các tỉnh/bang trong một quốc gia")
    @GetMapping(value = "/countries/{slug}/provinces/geojson", produces = "application/json")
    public ResponseEntity<String> getProvincesGeoJson(@PathVariable String slug) {
        return ResponseEntity.ok(geographyService.getProvincesGeoJsonByCountrySlug(slug));
    }

    // ── Geo-Data Lazy Loading ──────────────────────────────────────────────────

    @Operation(summary = "Tìm kiếm vùng địa lý theo khoáng sản và khí hậu")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Set<GeoTargetDto>>> searchTargets(
            @RequestParam(required = false) List<String> minerals,
            @RequestParam(required = false) List<String> climates) {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.searchTargetsByNames(minerals, climates)));
    }

    @Operation(summary = "Lấy dữ liệu khí hậu của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/climates")
    public ResponseEntity<ApiResponse<List<GeoClimate>>> getClimates(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getClimates(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu khoáng sản của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/minerals")
    public ResponseEntity<ApiResponse<List<GeoMineral>>> getMinerals(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getMinerals(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu động/thực vật của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/species")
    public ResponseEntity<ApiResponse<List<GeoSpecies>>> getSpecies(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getSpecies(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu thống kê lịch sử của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/statistics")
    public ResponseEntity<ApiResponse<List<GeoStatistic>>> getStatistics(
            @PathVariable TargetType targetType,
            @PathVariable String slug,
            @RequestParam(required = false) Integer startYear,
            @RequestParam(required = false) Integer endYear) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(
                ApiResponse.ok("Thành công", geoDataService.getStatistics(targetType, targetId, startYear, endYear)));
    }

    @GetMapping("/provinces/{slug}/population-density")
    public ResponseEntity<String> getProvincePopulationDensity(@PathVariable("slug") String slug) {

        // CHANGED: Now calling the optimized method that targets the Materialized View
        String geoJson = geographyService.getPopulationDensityGeoJsonBySlug(slug);

        return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(geoJson);
    }

    @Operation(summary = "Lấy nội dung chi tiết của một tỉnh/thành (mô tả, sự thật, danh hiệu)")
    @GetMapping("/entities/{targetType}/{slug}/details")
    public ResponseEntity<ApiResponse<ProvinceDetailsDto>> getDetails(
            @PathVariable TargetType targetType,
            @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getProvinceDetails(targetId)));
    }

    @Operation(summary = "Vì sao các loài cây/vật nuôi hợp với một tỉnh (lý do địa lý và lời giải thích)")
    @GetMapping("/provinces/{slug}/species-reasons")
    public ResponseEntity<ApiResponse<List<SpeciesReasonDto>>> getSpeciesReasons(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", speciesReasonRepository.findByProvinceSlug(slug)));
    }
}
