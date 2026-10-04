package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.EventDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.EventRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class EventServiceTest {

    @Mock private EventRepository eventRepository;
    @Mock private UserDiscoveryRepository discoveryRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;
    @Mock private ShopService shopService;

    @InjectMocks
    private EventService service;

    private final UUID userId = UUID.randomUUID();
    private final Set<String> claims = new HashSet<>();
    private final ProgressResponseDTO progress = new ProgressResponseDTO(3, 400, 300, 500);

    private void onDay(String date) {
        Instant noonInVietnam = LocalDate.parse(date).atTime(12, 0).atZone(DailyRewardService.ZONE).toInstant();
        ReflectionTestUtils.setField(service, "clock", Clock.fixed(noonInVietnam, DailyRewardService.ZONE));
    }

    @BeforeEach
    void setUp() {
        onDay("2026-10-04");
        when(eventRepository.claims(userId, EventService.GRAND_OPENING)).thenReturn(claims);
        when(eventRepository.insertClaim(eq(userId), eq(EventService.GRAND_OPENING), anyString()))
                .thenAnswer(inv -> claims.add(inv.getArgument(2)));
        // Did 6 provinces' worth of exploring, 4 discoveries, 1 stamp, no wonder, 2 trips, 0 quizzes.
        when(discoveryRepository.countDistinctProvincesBetween(eq(userId), any(), any())).thenReturn(6L);
        when(discoveryRepository.countDiscoveriesBetween(eq(userId), any(), any())).thenReturn(4L);
        when(eventRepository.countStamps(eq(userId), any(), any())).thenReturn(1);
        when(eventRepository.countWonderFinds(eq(userId), any(), any())).thenReturn(0);
        when(eventRepository.countReviewGames(eq(userId), eq("MAP"), any(), any())).thenReturn(2);
        when(eventRepository.countReviewGames(eq(userId), eq("QUIZ"), any(), any())).thenReturn(0);
        when(userProgressService.addXp(eq(userId), anyInt())).thenReturn(progress);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
        when(coinService.earnForXp(eq(userId), eq(CoinService.REASON_EVENT), anyString(), anyInt()))
                .thenAnswer(inv -> CoinService.coinsForXp(inv.getArgument(3)));
    }

    private EventDtos.Mission mission(EventDtos.State state, String code) {
        return state.missions().stream().filter(m -> m.code().equals(code)).findFirst().orElseThrow();
    }

    @Test
    void theGrandOpeningRunsForTwoWeeksFromOpeningDay() {
        EventDtos.State state = service.current(userId).orElseThrow();

        assertThat(state.code()).isEqualTo("GRAND_OPENING");
        assertThat(state.startsOn()).isEqualTo(LocalDate.of(2026, 10, 4));
        assertThat(state.endsOn()).isEqualTo(LocalDate.of(2026, 10, 17));
        assertThat(state.daysLeft()).isEqualTo(14);
        assertThat(state.running()).isTrue();
        assertThat(state.missions()).hasSize(6);
        assertThat(state.prize().itemCode()).isEqualTo(ShopService.FRAME_GRAND_OPENING);
        assertThat(state.prize().claimable()).isFalse();
    }

    @Test
    void progressIsCappedAtTheTarget() {
        EventDtos.State state = service.current(userId).orElseThrow();

        assertThat(mission(state, "EXPLORE_PROVINCES").progress()).isEqualTo(5);
        assertThat(mission(state, "DISCOVER").progress()).isEqualTo(4);
        assertThat(mission(state, "MEMORY_TRIP").progress()).isEqualTo(2);
        assertThat(mission(state, "MEMORY_QUIZ").progress()).isZero();
    }

    @Test
    void aFinishedMissionPaysXpAndCoinsOnce() {
        EventDtos.ClaimResult result = service.claim(userId, "GRAND_OPENING", "EXPLORE_PROVINCES");

        assertThat(result.xpAwarded()).isEqualTo(100);
        assertThat(result.coinsAwarded()).isEqualTo(20);
        assertThat(mission(result.event(), "EXPLORE_PROVINCES").claimed()).isTrue();
        verify(coinService).earnForXp(userId, CoinService.REASON_EVENT, "GRAND_OPENING:EXPLORE_PROVINCES", 100);

        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", "EXPLORE_PROVINCES")).isInstanceOf(AppException.class);
        verify(userProgressService).addXp(userId, 100);
    }

    @Test
    void unfinishedAndUnknownMissionsCantBeClaimed() {
        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", "MEMORY_QUIZ")).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", "FLY_TO_MARS")).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.claim(userId, "SUMMER_FAIR", "DISCOVER")).isInstanceOf(AppException.class);
        verify(userProgressService, never()).addXp(any(), anyInt());
    }

    @Test
    void thePrizeNeedsEveryMissionClaimedAndIsGivenOnce() {
        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", EventService.PRIZE)).isInstanceOf(AppException.class);

        claims.addAll(List.of("EXPLORE_PROVINCES", "DISCOVER", "STAMP_LANDMARKS", "FIND_WONDER", "MEMORY_TRIP", "MEMORY_QUIZ"));
        assertThat(service.current(userId).orElseThrow().prize().claimable()).isTrue();

        EventDtos.ClaimResult result = service.claim(userId, "GRAND_OPENING", EventService.PRIZE);
        assertThat(result.itemCode()).isEqualTo(ShopService.FRAME_GRAND_OPENING);
        assertThat(result.event().prize().claimed()).isTrue();
        assertThat(result.event().prize().claimable()).isFalse();
        verify(shopService).grantItem(userId, ShopService.FRAME_GRAND_OPENING);

        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", EventService.PRIZE)).isInstanceOf(AppException.class);
    }

    @Test
    void afterTheLastDayRewardsCanStillBeClaimedForThreeDays() {
        onDay("2026-10-20");
        EventDtos.State state = service.current(userId).orElseThrow();
        assertThat(state.running()).isFalse();
        assertThat(state.daysLeft()).isZero();
        assertThat(state.claimUntil()).isEqualTo(LocalDate.of(2026, 10, 20));
        assertThat(service.claim(userId, "GRAND_OPENING", "MEMORY_TRIP").xpAwarded()).isEqualTo(80);

        onDay("2026-10-21");
        assertThat(service.current(userId)).isEmpty();
        assertThatThrownBy(() -> service.claim(userId, "GRAND_OPENING", "EXPLORE_PROVINCES")).isInstanceOf(AppException.class);
    }

    @Test
    void thereIsNoEventBeforeOpeningDay() {
        onDay("2026-10-03");
        assertThat(service.current(userId)).isEmpty();
    }
}
