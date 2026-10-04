package com.pawspath.features.ai.service;

import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.service.CoinService;
import com.pawspath.features.user.service.UserProgressService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MaiQuizRewardServiceTest {

    @Mock private CoinService coinService;
    @Mock private UserProgressService userProgressService;

    @InjectMocks
    private MaiQuizRewardService service;

    private UUID userId;
    /** Refs already paid today, like the coin ledger's unique (reason, ref). */
    private final Set<String> paid = new HashSet<>();
    private final ProgressResponseDTO progress = new ProgressResponseDTO(2, 130, 100, 250);

    private static final String RIGHT = "{\"emotion\":\"happy\",\"type\":\"quiz_feedback\",\"text\":\"Yes!\",\"correct\":true,\"questionsRemaining\":2}";
    private static final String WRONG = "{\"emotion\":\"thinking\",\"type\":\"quiz_feedback\",\"text\":\"Hint...\",\"correct\":false,\"questionsRemaining\":1}";

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        when(coinService.earnForXp(eq(userId), eq(CoinService.REASON_MAI_QUIZ), anyString(), anyInt()))
                .thenAnswer(inv -> paid.add(inv.getArgument(2)) ? 2 : 0);
        when(userProgressService.addXp(userId, MaiQuizRewardService.XP_PER_CORRECT)).thenReturn(progress);
    }

    @Test
    void rightAnswerPaysXpOnTheServer() {
        MaiQuizRewardService.Reward reward = service.rewardIfCorrect(userId, RIGHT);

        assertThat(reward).isNotNull();
        assertThat(reward.xpAwarded()).isEqualTo(MaiQuizRewardService.XP_PER_CORRECT);
        assertThat(reward.progress()).isEqualTo(progress);
    }

    @Test
    void wrongAnswersChatAndJunkPayNothing() {
        assertThat(service.rewardIfCorrect(userId, WRONG)).isNull();
        assertThat(service.rewardIfCorrect(userId, "{\"type\":\"chat\",\"text\":\"Xin chào!\"}")).isNull();
        assertThat(service.rewardIfCorrect(userId, "not json")).isNull();
        verify(userProgressService, never()).addXp(any(), anyInt());
    }

    @Test
    void codeFencedRepliesStillCount() {
        assertThat(MaiQuizRewardService.isCorrectFeedback("```json\n" + RIGHT + "\n```")).isTrue();
    }

    @Test
    void onlyTheFirstFewRightAnswersADayPay() {
        for (int i = 0; i < MaiQuizRewardService.REWARDED_PER_DAY; i++) {
            assertThat(service.rewardIfCorrect(userId, RIGHT)).isNotNull();
        }

        assertThat(service.rewardIfCorrect(userId, RIGHT)).isNull();
        assertThat(paid).hasSize(MaiQuizRewardService.REWARDED_PER_DAY);
    }
}
