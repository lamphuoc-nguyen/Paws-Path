package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.service.LessonService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;

/** Lessons in the Learn panel (geology, weather and climate): which ones the player has finished, and finishing one. */
@RestController
@RequestMapping("/api/lessons")
@Tag(name = "Lessons", description = "Learn-panel lessons and their one-time XP reward")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class LessonController {

    private final LessonService lessonService;

    /** {@code score}: quick-check questions answered right on the first try, out of {@code questions}. */
    public record CompleteRequest(int score, int questions) {}

    @Operation(summary = "Every lesson with its XP and whether the player has finished it")
    @GetMapping
    public ResponseEntity<ApiResponse<List<LessonService.Lesson>>> list(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(lessonService.list(CurrentUser.id(principal))));
    }

    @Operation(summary = "Finish a lesson (XP and coins the first time only)")
    @PostMapping("/{code}/complete")
    public ResponseEntity<ApiResponse<LessonService.CompleteResult>> complete(
            @PathVariable String code, @RequestBody CompleteRequest body,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(lessonService.complete(
                CurrentUser.id(principal), code.toLowerCase(Locale.ROOT), body.score(), body.questions())));
    }
}
