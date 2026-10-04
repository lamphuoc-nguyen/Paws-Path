package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.service.PlayLimitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/** Healthy play: break reminders and a parent-set daily play-time limit. */
@RestController
@Tag(name = "Play time", description = "Break reminders and daily play-time limits")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class PlayLimitController {

    private final PlayLimitService playLimitService;

    /** {@code dailyMinutes}: 30, 45, 60, 90, 120, or null for no limit. */
    public record SetLimit(Integer dailyMinutes) {}

    @Operation(summary = "The signed-in player's daily limit and break interval")
    @GetMapping("/api/users/me/play-limit")
    public ResponseEntity<ApiResponse<PlayLimitService.PlayLimit>> mine(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(playLimitService.forPlayer(CurrentUser.id(principal))));
    }

    @Operation(summary = "A linked child's daily play-time limit (parents only)")
    @PreAuthorize("hasRole('PARENT')")
    @GetMapping("/api/users/students/{studentId}/play-limit")
    public ResponseEntity<ApiResponse<PlayLimitService.PlayLimit>> child(
            @PathVariable UUID studentId, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(playLimitService.forParent(CurrentUser.id(principal), studentId)));
    }

    @Operation(summary = "Set or remove a linked child's daily play-time limit (parents only)")
    @PreAuthorize("hasRole('PARENT')")
    @PutMapping("/api/users/students/{studentId}/play-limit")
    public ResponseEntity<ApiResponse<PlayLimitService.PlayLimit>> set(
            @PathVariable UUID studentId, @RequestBody SetLimit body, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                playLimitService.set(CurrentUser.id(principal), studentId, body == null ? null : body.dailyMinutes())));
    }
}
