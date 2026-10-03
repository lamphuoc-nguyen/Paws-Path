package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.ReviewProgressDtos;
import com.pawspath.features.user.service.ReviewProgressService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/** Review progress (Memory Trip / Memory Quiz) for parents and teachers. */
@RestController
@Tag(name = "Review progress", description = "What students remember from the review games")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class ReviewProgressController {

    private final ReviewProgressService reviewProgressService;

    @Operation(summary = "The signed-in player's own review progress and what is due for review")
    @GetMapping("/api/review/progress")
    public ResponseEntity<ApiResponse<ReviewProgressDtos.Summary>> mine(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewProgressService.forSelf(CurrentUser.id(principal))));
    }

    @Operation(summary = "A linked child's review progress (parents only)")
    @PreAuthorize("hasRole('PARENT')")
    @GetMapping("/api/users/students/{studentId}/review-progress")
    public ResponseEntity<ApiResponse<ReviewProgressDtos.Summary>> child(
            @PathVariable UUID studentId, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewProgressService.forParent(CurrentUser.id(principal), studentId)));
    }

    @Operation(summary = "Review progress for every student in a class (the class's teacher only)")
    @PreAuthorize("hasRole('TEACHER')")
    @GetMapping("/api/teacher/classes/{classId}/review-progress")
    public ResponseEntity<ApiResponse<List<ReviewProgressDtos.Summary>>> classProgress(
            @PathVariable UUID classId, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(reviewProgressService.forTeacherClass(CurrentUser.id(principal), classId)));
    }
}
