package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.WonderDtos;
import com.pawspath.features.user.service.WonderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Hidden wonders for the authenticated player. */
@RestController
@RequestMapping("/api/wonders")
@Tag(name = "Wonders", description = "Hidden natural and ancient wonders")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class WonderController {

    private final WonderService wonderService;

    @Operation(summary = "All hidden wonders with riddles and the player's finds")
    @GetMapping
    public ResponseEntity<ApiResponse<WonderDtos.Wonders>> list(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(wonderService.list(CurrentUser.id(principal))));
    }

    @Operation(summary = "Discover a wonder (idempotent; XP only the first time)")
    @PostMapping("/{code}/discover")
    public ResponseEntity<ApiResponse<WonderDtos.DiscoverResult>> discover(
            @PathVariable String code, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(wonderService.discover(CurrentUser.id(principal), code.toUpperCase())));
    }
}
