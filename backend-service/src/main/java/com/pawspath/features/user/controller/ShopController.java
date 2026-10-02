package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.ShopDtos;
import com.pawspath.features.user.service.ShopService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/** Paw Coins balance and shop for the authenticated player (no user id in the path). */
@RestController
@RequestMapping("/api/shop")
@Tag(name = "Shop", description = "Paw Coins balance, shop items, avatar frames and sparkle hints")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class ShopController {

    private final ShopService shopService;

    @Operation(summary = "Paw Coins balance, shop items with what the player owns, and recent coin history")
    @GetMapping
    public ResponseEntity<ApiResponse<ShopDtos.State>> state(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(shopService.getState(CurrentUser.id(principal))));
    }

    @Operation(summary = "Buy a shop item with Paw Coins")
    @PostMapping("/items/{code}/buy")
    public ResponseEntity<ApiResponse<ShopDtos.State>> buy(
            @PathVariable String code, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Item bought",
                shopService.buy(CurrentUser.id(principal), code.toUpperCase())));
    }

    @Operation(summary = "Wear an owned avatar frame (code null to take it off)")
    @PostMapping("/frames/equip")
    public ResponseEntity<ApiResponse<ShopDtos.State>> equip(
            @RequestBody ShopDtos.EquipRequest request, @AuthenticationPrincipal UserDetails principal) {
        String code = request.code() == null || request.code().isBlank() ? null : request.code().toUpperCase();
        return ResponseEntity.ok(ApiResponse.ok(shopService.equipFrame(CurrentUser.id(principal), code)));
    }

    @Operation(summary = "Use one sparkle hint")
    @PostMapping("/hints/use")
    public ResponseEntity<ApiResponse<ShopDtos.State>> useHint(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(shopService.useHint(CurrentUser.id(principal))));
    }
}
