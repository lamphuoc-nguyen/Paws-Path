package com.pawspath.features.user.service;

import com.pawspath.features.user.dto.DailyStateDTO;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserDailyLogin;
import com.pawspath.features.user.entity.UserDailyQuest;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDailyQuestRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** The 7-day login cycle gives coins, helpers and a frame chest (not XP-only, never random). */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class DailyLoginGiftTest {

    @Mock private UserDailyLoginRepository loginRepository;
    @Mock private UserDailyQuestRepository questRepository;
    @Mock private UserDiscoveryRepository discoveryRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;
    @Mock private ShopService shopService;

    @InjectMocks
    private DailyRewardService service;

    private UUID userId;
    private UserDailyLogin login;
    private final LocalDate today = DailyRewardService.today();

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        login = new UserDailyLogin();
        login.setUserId(userId);
        when(loginRepository.findForUpdate(userId)).thenReturn(Optional.of(login));
        when(loginRepository.findById(userId)).thenReturn(Optional.of(login));
        List<UserDailyQuest> rows = new ArrayList<>();
        for (String code : List.of(DailyRewardService.QUEST_LOGIN, DailyRewardService.QUEST_DISCOVER,
                DailyRewardService.QUEST_PROVINCES, DailyRewardService.QUEST_BONUS)) {
            UserDailyQuest q = new UserDailyQuest();
            q.setQuestCode(code);
            q.setTarget(1);
            rows.add(q);
        }
        when(questRepository.findByUserIdAndQuestDate(userId, today)).thenReturn(rows);
        when(userProgressService.getProgress(userId)).thenReturn(new ProgressResponseDTO(1, 10, 0, 100));
        when(shopService.nextGiftFrame(userId)).thenReturn("FRAME_GOLD");
    }

    /** Puts the player on the day before {@code day} of the cycle, claimed yesterday. */
    private void onDay(int day) {
        login.setCurrentStreak(day - 1);
        login.setLastClaimDate(day == 1 ? null : today.minusDays(1));
    }

    @Test
    void dayOneGivesCoinsAndASmallXp() {
        onDay(1);

        DailyStateDTO state = service.claimLogin(userId);

        verify(coinService).earn(userId, CoinService.REASON_LOGIN, today.toString(), 20);
        verify(userProgressService).addXp(userId, DailyRewardService.LOGIN_XP);
        assertThat(state.login().granted()).isEqualTo(new DailyStateDTO.Grant("COINS", null, 20, 0));
    }

    @Test
    void dayThreePutsASparkleHintInTheBag() {
        onDay(3);
        when(shopService.grantItem(userId, ShopService.SPARKLE_HINT)).thenReturn(true);

        DailyStateDTO state = service.claimLogin(userId);

        assertThat(state.login().granted()).isEqualTo(new DailyStateDTO.Grant("ITEM", ShopService.SPARKLE_HINT, 1, 0));
        verify(coinService, never()).earn(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void aFullBagGivesTheItemsPriceInCoins() {
        onDay(3);
        when(shopService.grantItem(userId, ShopService.SPARKLE_HINT)).thenReturn(false);

        DailyStateDTO state = service.claimLogin(userId);

        int price = ShopService.price(ShopService.SPARKLE_HINT);
        assertThat(state.login().granted().coinsInstead()).isEqualTo(price);
        verify(coinService).earn(userId, CoinService.REASON_LOGIN, today.toString(), price);
    }

    @Test
    void dayFiveAddsAStreakShield() {
        onDay(5);
        login.setShields(0);

        service.claimLogin(userId);

        assertThat(login.getShields()).isEqualTo(1);
    }

    @Test
    void daySevenChestGivesTheNextFrame() {
        onDay(7);
        when(shopService.grantItem(userId, "FRAME_GOLD")).thenReturn(true);

        DailyStateDTO state = service.claimLogin(userId);

        assertThat(state.login().granted()).isEqualTo(new DailyStateDTO.Grant("CHEST", "FRAME_GOLD", 1, 0));
    }

    @Test
    void daySevenChestGivesCoinsOnceEveryFrameIsOwned() {
        onDay(7);
        when(shopService.nextGiftFrame(userId)).thenReturn(null);

        DailyStateDTO state = service.claimLogin(userId);

        assertThat(state.login().granted()).isEqualTo(new DailyStateDTO.Grant("CHEST", null, DailyRewardService.CHEST_COINS, 0));
        verify(coinService).earn(eq(userId), eq(CoinService.REASON_LOGIN), anyString(), eq(DailyRewardService.CHEST_COINS));
    }

    @Test
    void weekShowsWhatEachDayGives() {
        onDay(1);

        DailyStateDTO state = service.getState(userId);

        assertThat(state.login().week()).extracting(DailyStateDTO.Day::rewardKind)
                .containsExactly("COINS", "COINS", "ITEM", "COINS", "ITEM", "COINS", "CHEST");
        assertThat(state.login().week().get(6).rewardCode()).isEqualTo("FRAME_GOLD");
        assertThat(state.login().todayRewardXp()).isEqualTo(DailyRewardService.LOGIN_XP);
    }
}
