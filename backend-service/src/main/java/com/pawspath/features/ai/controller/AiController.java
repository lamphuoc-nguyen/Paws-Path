package com.pawspath.features.ai.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.ai.dto.AiChatRequest;
import com.pawspath.features.ai.dto.AiChatResponse;
import com.pawspath.features.ai.service.GeminiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI", description = "Gemini-powered NPC APIs")
@RequiredArgsConstructor
public class AiController {

    private final GeminiService geminiService;

    @PostMapping("/chat")
    @Operation(summary = "Chat with the Mai NPC through Gemini")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(@Valid @RequestBody AiChatRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(new AiChatResponse(geminiService.chat(request))));
    }
}
