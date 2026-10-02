package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.DiscoveryRequestDTO;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.exception.AlreadyDiscoveredException;
import com.pawspath.features.user.service.DiscoveryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class DiscoveryController {

    private final DiscoveryService discoveryService;

    @PostMapping("/{id}/discoveries")
    public ResponseEntity<ApiResponse<ProgressResponseDTO>> recordDiscovery(
            @PathVariable("id") UUID userId,
            @Valid @RequestBody DiscoveryRequestDTO request,
            @AuthenticationPrincipal UserDetails principal) {

        CurrentUser.requireSelf(principal, userId);

        ProgressResponseDTO progress = discoveryService.recordDiscovery(
                userId,
                request.getProvinceId(),
                request.getInteractableId()
        );

        return ResponseEntity.ok(ApiResponse.ok(progress));
    }

    @GetMapping("/{id}/provinces/progress")
    public ResponseEntity<ApiResponse<java.util.List<com.pawspath.features.user.dto.ProvinceProgressDTO>>> getProvincesProgress(
            @PathVariable("id") UUID userId,
            @AuthenticationPrincipal UserDetails principal) {

        CurrentUser.requireSelfOrAdmin(principal, userId);

        java.util.List<com.pawspath.features.user.dto.ProvinceProgressDTO> progressList = 
                discoveryService.getAllProvincesProgress(userId);
                
        return ResponseEntity.ok(ApiResponse.ok(progressList));
    }

    @ExceptionHandler(AlreadyDiscoveredException.class)
    public ResponseEntity<ApiResponse<Void>> handleAlreadyDiscoveredException(AlreadyDiscoveredException ex) {
        // Return 409 Conflict with a clean message so the frontend knows not to animate XP gain
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.fail(ex.getMessage()));
    }
}
