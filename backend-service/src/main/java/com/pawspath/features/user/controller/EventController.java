package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.EventDtos;
import com.pawspath.features.user.service.EventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Limited-time events for the authenticated player. */
@RestController
@RequestMapping("/api/events")
@Tag(name = "Events", description = "Limited-time events: geography missions and a grand prize")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @Operation(summary = "The event on today, with the player's missions (data is null when there is none)")
    @GetMapping("/current")
    public ResponseEntity<ApiResponse<EventDtos.State>> current(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(eventService.current(CurrentUser.id(principal)).orElse(null)));
    }

    @Operation(summary = "Claim a finished mission, or PRIZE once every mission is claimed")
    @PostMapping("/{eventCode}/claims/{claimCode}")
    public ResponseEntity<ApiResponse<EventDtos.ClaimResult>> claim(
            @PathVariable String eventCode, @PathVariable String claimCode,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Reward claimed",
                eventService.claim(CurrentUser.id(principal), eventCode.toUpperCase(), claimCode.toUpperCase())));
    }
}
