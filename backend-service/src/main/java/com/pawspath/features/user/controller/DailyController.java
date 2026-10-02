package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.DailyStateDTO;
import com.pawspath.features.user.service.DailyRewardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/** Daily login and daily quests. Always acts on the authenticated user (no user id in the path). */
@RestController
@RequestMapping("/api/daily")
@Tag(name = "Daily", description = "Daily login streak and daily quests")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class DailyController {

    private final DailyRewardService dailyRewardService;

    private static UUID userId(UserDetails principal) {
        return CurrentUser.id(principal);
    }

    @Operation(summary = "Daily login and quests for today")
    @GetMapping
    public ResponseEntity<ApiResponse<DailyStateDTO>> state(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(dailyRewardService.getState(userId(principal))));
    }

    @Operation(summary = "Claim the login reward for today")
    @PostMapping("/login/claim")
    public ResponseEntity<ApiResponse<DailyStateDTO>> claimLogin(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Daily login claimed", dailyRewardService.claimLogin(userId(principal))));
    }

    @Operation(summary = "Claim a completed daily quest (or BONUS once all are claimed)")
    @PostMapping("/quests/{code}/claim")
    public ResponseEntity<ApiResponse<DailyStateDTO>> claimQuest(
            @PathVariable String code, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Quest claimed",
                dailyRewardService.claimQuest(userId(principal), code.toUpperCase())));
    }
}
