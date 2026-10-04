package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.MasteryDtos;
import com.pawspath.features.user.service.MasteryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Mastery tracks for the authenticated player (no user id in the path). */
@RestController
@RequestMapping("/api/mastery")
@Tag(name = "Mastery", description = "Long-term mastery tracks with bronze/silver/gold tier rewards")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class MasteryController {

    private final MasteryService masteryService;

    @Operation(summary = "All mastery tracks with progress and tier status")
    @GetMapping
    public ResponseEntity<ApiResponse<MasteryDtos.State>> state(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(masteryService.getState(CurrentUser.id(principal))));
    }

    @Operation(summary = "Claim a reached tier's XP reward (once per tier)")
    @PostMapping("/{track}/tiers/{tier}/claim")
    public ResponseEntity<ApiResponse<MasteryDtos.ClaimResult>> claim(
            @PathVariable String track, @PathVariable int tier, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Mastery tier claimed",
                masteryService.claim(CurrentUser.id(principal), track.toUpperCase(), tier)));
    }
}
