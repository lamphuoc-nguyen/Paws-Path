package com.pawspath.features.ai.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.ai.dto.AiChatRequest;
import com.pawspath.features.ai.dto.AiChatResponse;
import com.pawspath.features.ai.dto.AiTtsRequest;
import com.pawspath.features.ai.service.GeminiService;
import com.pawspath.features.ai.service.MaiQuizRewardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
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
    private final MaiQuizRewardService maiQuizRewardService;

    @PostMapping("/chat")
    @Operation(summary = "Chat with the Mai NPC through Gemini (a right quiz answer pays XP, capped per day)")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(@Valid @RequestBody AiChatRequest request,
                                                            @AuthenticationPrincipal UserDetails principal) {
        String reply = geminiService.chat(request);
        MaiQuizRewardService.Reward reward = maiQuizRewardService.rewardIfCorrect(CurrentUser.id(principal), reply);
        return ResponseEntity.ok(ApiResponse.ok(reward == null
                ? new AiChatResponse(reply, 0, null)
                : new AiChatResponse(reply, reward.xpAwarded(), reward.progress())));
    }

    @PostMapping("/tts")
    @Operation(summary = "Synthesize Mai's spoken voice (Vietnamese or English) as audio/wav")
    public ResponseEntity<byte[]> tts(@Valid @RequestBody AiTtsRequest request) {
        byte[] wav = geminiService.synthesizeSpeech(request.text(), request.lang(), request.emotion());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("audio/wav"))
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
                .body(wav);
    }
}
