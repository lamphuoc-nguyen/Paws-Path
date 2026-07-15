package com.pawspath.features.user.controller;

import com.pawspath.features.user.dto.AddXpRequestDTO;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.service.UserProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users/{id}")
@RequiredArgsConstructor
public class UserProgressController {

    private final UserProgressService userProgressService;

    @GetMapping("/progress")
    public ResponseEntity<ProgressResponseDTO> getProgress(@PathVariable("id") UUID userId) {
        return ResponseEntity.ok(userProgressService.getProgress(userId));
    }

    @PostMapping("/xp")
    public ResponseEntity<ProgressResponseDTO> addXp(
            @PathVariable("id") UUID userId,
            @RequestBody AddXpRequestDTO requestDTO) {
        return ResponseEntity.ok(userProgressService.addXp(userId, requestDTO.getXpToAdd()));
    }
}
