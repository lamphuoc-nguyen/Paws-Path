package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.repository.TutorialRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;
import java.util.Set;

/** Remembers, per account, that the player has seen Mai's first-run tutorial. */
@RestController
@RequestMapping("/api/tutorial")
@Tag(name = "Tutorial", description = "Whether the player has finished or skipped the first-run tutorial")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class TutorialController {

    private static final Set<String> OUTCOMES = Set.of("DONE", "SKIPPED");

    private final TutorialRepository tutorialRepository;

    /** {@code outcome} is DONE, SKIPPED, or null when the tutorial hasn't been seen. */
    public record State(boolean seen, String outcome) {}

    public record SaveRequest(String outcome) {}

    @Operation(summary = "Has the player seen the tutorial?")
    @GetMapping
    public ResponseEntity<ApiResponse<State>> get(@AuthenticationPrincipal UserDetails principal) {
        String outcome = tutorialRepository.outcome(CurrentUser.id(principal)).orElse(null);
        return ResponseEntity.ok(ApiResponse.ok(new State(outcome != null, outcome)));
    }

    @Operation(summary = "Mark the tutorial as finished (DONE) or skipped (SKIPPED)")
    @PutMapping
    public ResponseEntity<ApiResponse<State>> save(@RequestBody SaveRequest body,
                                                   @AuthenticationPrincipal UserDetails principal) {
        String outcome = body == null || body.outcome() == null ? "" : body.outcome().toUpperCase(Locale.ROOT);
        if (!OUTCOMES.contains(outcome)) throw AppException.badRequest("outcome must be DONE or SKIPPED");
        tutorialRepository.save(CurrentUser.id(principal), outcome);
        return ResponseEntity.ok(ApiResponse.ok(new State(true, outcome)));
    }

    @Operation(summary = "Forget it, so the tutorial plays again (Replay tutorial)")
    @DeleteMapping
    public ResponseEntity<ApiResponse<State>> clear(@AuthenticationPrincipal UserDetails principal) {
        tutorialRepository.clear(CurrentUser.id(principal));
        return ResponseEntity.ok(ApiResponse.ok(new State(false, null)));
    }
}
