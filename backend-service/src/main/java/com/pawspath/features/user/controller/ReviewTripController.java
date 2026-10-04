package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.ReviewTripDtos;
import com.pawspath.features.user.service.ReviewTripService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Memory Trip: "where was it?" review of the places the authenticated player has found. */
@RestController
@RequestMapping("/api/review-trip")
@Tag(name = "Memory Trip", description = "Map review game built from the player's own finds")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class ReviewTripController {

    private final ReviewTripService reviewTripService;

    @Operation(summary = "Places to find this trip (only places the player has found), plus review progress")
    @GetMapping("/deck")
    public ResponseEntity<ApiResponse<ReviewTripDtos.Deck>> deck(
            @RequestParam(defaultValue = "" + ReviewTripService.DEFAULT_ROUNDS) int rounds,
            @RequestParam(defaultValue = "false") boolean easy,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewTripService.deck(CurrentUser.id(principal), rounds, easy)));
    }

    @Operation(summary = "Score one guess and reveal where the place really is (nothing is saved)")
    @PostMapping("/guess")
    public ResponseEntity<ApiResponse<ReviewTripDtos.Reveal>> guess(
            @RequestBody ReviewTripDtos.Guess guess, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewTripService.guess(CurrentUser.id(principal), guess)));
    }

    @Operation(summary = "Finish a trip: re-scores every guess, saves review progress, pays the daily rewards")
    @PostMapping("/finish")
    public ResponseEntity<ApiResponse<ReviewTripDtos.FinishResult>> finish(
            @RequestBody ReviewTripDtos.Finish finish, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewTripService.finish(CurrentUser.id(principal), finish)));
    }
}
