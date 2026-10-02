package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.PassportDtos;
import com.pawspath.features.user.service.PassportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/** Passport stamps for the authenticated player (no user id in the path). */
@RestController
@RequestMapping("/api/passport")
@Tag(name = "Passport", description = "Landmark passport stamps and explored countries")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class PassportController {

    private final PassportService passportService;

    @Operation(summary = "All passport stamps of the current player")
    @GetMapping
    public ResponseEntity<ApiResponse<PassportDtos.Passport>> passport(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(passportService.getPassport(CurrentUser.id(principal))));
    }

    @Operation(summary = "Stamp a visited landmark (idempotent; XP only on the first visit)")
    @PostMapping("/stamps/{landmarkId}")
    public ResponseEntity<ApiResponse<PassportDtos.StampResult>> stamp(
            @PathVariable UUID landmarkId, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(passportService.stamp(CurrentUser.id(principal), landmarkId)));
    }
}
