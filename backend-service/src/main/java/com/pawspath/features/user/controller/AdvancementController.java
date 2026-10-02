package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.AdvancementDtos;
import com.pawspath.features.user.dto.DiscoveryBookDtos;
import com.pawspath.features.user.service.AdvancementService;
import com.pawspath.features.user.service.DiscoveryBookService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Advancement book and discovery book for the authenticated player (no user id in the path). */
@RestController
@RequestMapping("/api")
@Tag(name = "Books", description = "Advancement trees and the discovery book")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class AdvancementController {

    private final AdvancementService advancementService;
    private final DiscoveryBookService discoveryBookService;

    @Operation(summary = "All advancements with progress, unlock and claim status")
    @GetMapping("/advancements")
    public ResponseEntity<ApiResponse<AdvancementDtos.State>> advancements(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(advancementService.getState(CurrentUser.id(principal))));
    }

    @Operation(summary = "Claim a reached advancement's XP reward (once)")
    @PostMapping("/advancements/{code}/claim")
    public ResponseEntity<ApiResponse<AdvancementDtos.ClaimResult>> claim(
            @PathVariable String code, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Advancement claimed",
                advancementService.claim(CurrentUser.id(principal), code.toUpperCase())));
    }

    @Operation(summary = "Discovery book: every species, mineral and soil layer with the player's finds")
    @GetMapping("/discovery-book")
    public ResponseEntity<ApiResponse<DiscoveryBookDtos.Book>> discoveryBook(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(discoveryBookService.getBook(CurrentUser.id(principal))));
    }
}
