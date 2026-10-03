package com.pawspath.features.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.service.CoinService;
import com.pawspath.features.user.service.DailyRewardService;
import com.pawspath.features.user.service.UserProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Rewards right answers in Mai's quiz on the server (the browser used to add the XP on its own,
 * so it vanished on refresh). Mai's reply decides right or wrong; the first few right answers a
 * day pay a little XP and Paw Coins. The cap reuses the coin ledger's "pay once per (reason, ref)"
 * rule with refs "date:1".."date:N", so no extra table is needed and repeats can't pay twice.
 */
@Service
@RequiredArgsConstructor
public class MaiQuizRewardService {

    public static final int XP_PER_CORRECT = 10;
    /** Right answers per day (Vietnam time) that pay; later ones are just for fun. */
    public static final int REWARDED_PER_DAY = 6;

    /** XP given for this reply, and the player's progress after it. */
    public record Reward(int xpAwarded, ProgressResponseDTO progress) {}

    private static final ObjectMapper JSON = new ObjectMapper();

    private final CoinService coinService;
    private final UserProgressService userProgressService;

    /** The reward for Mai's reply, or null when it isn't a right quiz answer or today's paid answers are used up. */
    @Transactional
    public Reward rewardIfCorrect(UUID userId, String reply) {
        if (!isCorrectFeedback(reply)) return null;
        LocalDate today = DailyRewardService.today();
        for (int n = 1; n <= REWARDED_PER_DAY; n++) {
            if (coinService.earnForXp(userId, CoinService.REASON_MAI_QUIZ, today + ":" + n, XP_PER_CORRECT) > 0) {
                return new Reward(XP_PER_CORRECT, userProgressService.addXp(userId, XP_PER_CORRECT));
            }
        }
        return null;
    }

    /** True when the reply is Mai's JSON {"type":"quiz_feedback","correct":true,...} (code fences tolerated). */
    static boolean isCorrectFeedback(String reply) {
        if (reply == null) return false;
        String text = reply.strip();
        if (text.startsWith("```")) {
            text = text.replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
        }
        try {
            JsonNode node = JSON.readTree(text);
            return node != null && "quiz_feedback".equals(node.path("type").asText())
                    && node.path("correct").asBoolean(false);
        } catch (Exception e) {
            return false;
        }
    }
}
