package com.pawspath.features.user.controller;

import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.user.dto.AddXpRequestDTO;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.service.UserProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users/{id}")
@RequiredArgsConstructor
public class UserProgressController {

    private final UserProgressService userProgressService;

    @GetMapping("/progress")
    public ResponseEntity<ProgressResponseDTO> getProgress(
            @PathVariable("id") UUID userId,
            @AuthenticationPrincipal UserDetails principal) {
        CurrentUser.requireSelfOrAdmin(principal, userId);
        return ResponseEntity.ok(userProgressService.getProgress(userId));
    }

    /**
     * Manual XP grant. Admin only: players earn XP server-side (discoveries, daily rewards),
     * so letting a client add XP would let anyone mint unlimited XP.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/xp")
    public ResponseEntity<ProgressResponseDTO> addXp(
            @PathVariable("id") UUID userId,
            @RequestBody AddXpRequestDTO requestDTO) {
        return ResponseEntity.ok(userProgressService.addXp(userId, requestDTO.getXpToAdd()));
    }
}
