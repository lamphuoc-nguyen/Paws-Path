package com.pawspath.features.earth.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/earth")
@Tag(name = "Earth Admin", description = "Quản trị dữ liệu Bản đồ")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class EarthAdminController {

    // TODO: Implement CRUD for LuClimates, LuMinerals, LuSpecies
    // TODO: Implement PUT endpoints for GeoClimates, GeoMinerals, GeoSpecies
    
    @Operation(summary = "Kiểm tra kết nối Admin API")
    @GetMapping("/ping")
    public String ping() {
        return "Earth Admin API is ready for implementation.";
    }
}
