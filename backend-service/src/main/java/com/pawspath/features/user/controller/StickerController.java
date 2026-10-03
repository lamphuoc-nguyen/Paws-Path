package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.StickerDtos;
import com.pawspath.features.user.service.StickerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sticker album of the authenticated player. */
@RestController
@RequestMapping("/api/stickers")
@Tag(name = "Sticker album", description = "Stickers earned by mastering what the player learned, and the Paws companion")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class StickerController {

    private final StickerService stickerService;

    @Operation(summary = "Album pages (one slot per thing learned, earned when mastered) and the companion's stage")
    @GetMapping
    public ResponseEntity<ApiResponse<StickerDtos.Album>> album(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(stickerService.album(CurrentUser.id(principal))));
    }
}
