package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.QuizDtos;
import com.pawspath.features.user.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Memory Quiz: multiple-choice review of what the authenticated player has learned. */
@RestController
@RequestMapping("/api/quiz")
@Tag(name = "Memory Quiz", description = "Quiz built from the player's own finds, harder as they remember more")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @Operation(summary = "Questions for this quiz (only about things the player learned), plus quiz progress")
    @GetMapping("/deck")
    public ResponseEntity<ApiResponse<QuizDtos.Deck>> deck(
            @RequestParam(defaultValue = "" + QuizService.DEFAULT_QUESTIONS) int questions,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.deck(CurrentUser.id(principal), questions)));
    }

    @Operation(summary = "Things the player learned (most in need of review first), for Mai's quiz")
    @GetMapping("/topics")
    public ResponseEntity<ApiResponse<java.util.List<QuizDtos.Topic>>> topics(
            @RequestParam(defaultValue = "8") int limit, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.topics(CurrentUser.id(principal), limit)));
    }

    @Operation(summary = "Check one answer and show the right one (nothing is saved)")
    @PostMapping("/answer")
    public ResponseEntity<ApiResponse<QuizDtos.Result>> answer(
            @RequestBody QuizDtos.Answer answer, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.answer(CurrentUser.id(principal), answer)));
    }

    @Operation(summary = "Finish a quiz: re-checks every answer, moves memory levels, pays the daily rewards")
    @PostMapping("/finish")
    public ResponseEntity<ApiResponse<QuizDtos.FinishResult>> finish(
            @RequestBody QuizDtos.Finish finish, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.finish(CurrentUser.id(principal), finish)));
    }
}
