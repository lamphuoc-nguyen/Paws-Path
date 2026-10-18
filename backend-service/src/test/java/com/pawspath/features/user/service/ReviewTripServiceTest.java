package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.ReviewTripDtos;
import com.pawspath.features.user.repository.ReviewTripRepository;
import com.pawspath.features.user.repository.ReviewTripRepository.CardStats;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ReviewTripServiceTest {

    @Mock private UserLandmarkStampRepository stampRepository;
    @Mock private LandmarkRepository landmarkRepository;
    @Mock private WonderRepository wonderRepository;
    @Mock private ReviewTripRepository reviewRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;

    @InjectMocks
    private ReviewTripService service;

    private UUID userId;
    private final UUID eiffelId = UUID.randomUUID();
    private final UUID tripId = UUID.randomUUID();
    private final ProgressResponseDTO progress = new ProgressResponseDTO(2, 120, 100, 250);

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();

        Landmark eiffel = new Landmark();
        ReflectionTestUtils.setField(eiffel, "id", eiffelId);
        ReflectionTestUtils.setField(eiffel, "nameEn", "Eiffel Tower");
        ReflectionTestUtils.setField(eiffel, "countryNameEn", "France");
        ReflectionTestUtils.setField(eiffel, "latitude", 48.8584);
        ReflectionTestUtils.setField(eiffel, "longitude", 2.2945);
        UserLandmarkStampRepository.StampView stamp = new UserLandmarkStampRepository.StampView() {
            public UUID getLandmarkId() { return eiffelId; }
            public String getCountryIso2() { return "FR"; }
            public Instant getStampedAt() { return Instant.now(); }
        };
        when(stampRepository.findStamps(userId)).thenReturn(List.of(stamp));
        when(landmarkRepository.findAllById(List.of(eiffelId))).thenReturn(List.of(eiffel));

        Wonder halong = new Wonder();
        ReflectionTestUtils.setField(halong, "code", "HA_LONG_BAY");
        ReflectionTestUtils.setField(halong, "nameEn", "Hạ Long Bay");
        ReflectionTestUtils.setField(halong, "latitude", 20.9101);
        ReflectionTestUtils.setField(halong, "longitude", 107.1839);
        ReflectionTestUtils.setField(halong, "riddleEn", "A mother dragon...");
        when(wonderRepository.findFinds(userId)).thenReturn(List.<Object[]>of(new Object[]{"HA_LONG_BAY", null}));
        when(wonderRepository.findAllById(List.of("HA_LONG_BAY"))).thenReturn(List.of(halong));

        when(reviewRepository.exploredProvinces(userId)).thenReturn(List.of(
                new ReviewTripRepository.ExploredProvince("quang-ninh", "Quảng Ninh", 21.1, 107.3, null, null, 4, "viet-nam")));
        when(reviewRepository.cards(userId)).thenReturn(Map.of());
        when(reviewRepository.insertTrip(eq(userId), eq("MAP"), anyInt(), anyInt(), anyInt())).thenReturn(tripId);
        when(userProgressService.addXp(eq(userId), anyInt())).thenReturn(progress);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
    }

    private static ReviewTripDtos.Guess guess(String kind, String ref, double lat, double lng) {
        return new ReviewTripDtos.Guess(kind, ref, lat, lng, false);
    }

    @Test
    void deckOnlyHoldsPlacesThePlayerFoundAndHidesTheAnswer() {
        ReviewTripDtos.Deck deck = service.deck(userId, 5);

        assertThat(deck.cards()).extracting(ReviewTripDtos.Card::ref)
                .containsExactlyInAnyOrder(eiffelId.toString(), "HA_LONG_BAY", "quang-ninh");
        assertThat(deck.overview().learned()).isEqualTo(3);
        assertThat(deck.overview().provinces()).isEqualTo(1);
        ReviewTripDtos.Card province = deck.cards().stream().filter(c -> c.kind().equals("PROVINCE")).findFirst().orElseThrow();
        assertThat(province.scope()).isEqualTo("VIETNAM");
        assertThat(province.finds()).isEqualTo(4);
        assertThat(ReviewTripService.distanceKm(province.hintLat(), province.hintLng(), 21.1, 107.3)).isLessThan(40);
    }

    @Test
    void normalDecksHaveNoPinsToChooseFrom() {
        assertThat(service.deck(userId, 5).cards()).allMatch(c -> c.choices().isEmpty());
    }

    @Test
    void easyModeOffersTheAnswerAndTwoFarDecoys() {
        Landmark tokyo = new Landmark();
        ReflectionTestUtils.setField(tokyo, "latitude", 35.68);
        ReflectionTestUtils.setField(tokyo, "longitude", 139.69);
        Landmark cairo = new Landmark();
        ReflectionTestUtils.setField(cairo, "latitude", 30.04);
        ReflectionTestUtils.setField(cairo, "longitude", 31.24);
        Landmark london = new Landmark();
        ReflectionTestUtils.setField(london, "latitude", 51.5);
        ReflectionTestUtils.setField(london, "longitude", -0.12);
        when(landmarkRepository.findAll()).thenReturn(List.of(tokyo, cairo, london));
        when(wonderRepository.findAll()).thenReturn(List.of());
        // Hà Nội is too close to Quảng Ninh; Vientiane is far enough but in another country.
        when(reviewRepository.provinceCentres()).thenReturn(List.of(
                new ReviewTripRepository.ProvinceCentre(21.0, 105.8, "viet-nam"),
                new ReviewTripRepository.ProvinceCentre(17.97, 102.6, "laos"),
                new ReviewTripRepository.ProvinceCentre(10.8, 106.7, "viet-nam"),
                new ReviewTripRepository.ProvinceCentre(16.0, 108.2, "viet-nam")));

        ReviewTripDtos.Deck deck = service.deck(userId, 5, true);

        ReviewTripDtos.Card eiffel = deck.cards().stream().filter(c -> c.ref().equals(eiffelId.toString())).findFirst().orElseThrow();
        assertThat(eiffel.choices()).hasSize(3).contains(new ReviewTripDtos.Choice(48.8584, 2.2945));
        // London (~340 km) is too close to be a fair decoy for Paris; Tokyo and Cairo are used.
        assertThat(eiffel.choices()).doesNotContain(new ReviewTripDtos.Choice(51.5, -0.12));
        ReviewTripDtos.Card province = deck.cards().stream().filter(c -> c.kind().equals("PROVINCE")).findFirst().orElseThrow();
        assertThat(province.choices()).hasSize(3).contains(new ReviewTripDtos.Choice(21.1, 107.3))
                .doesNotContain(new ReviewTripDtos.Choice(17.97, 102.6));
    }

    @Test
    void smallCountriesBorrowDecoysFromTheirNeighbours() {
        ReviewTripService.Place singapore = new ReviewTripService.Place(ReviewTripService.Kind.PROVINCE, "central-singapore",
                "Central Singapore", "Central Singapore", 1.29, 103.85, null, null, null, null, null, null, null, null, 2, "singapore");
        List<ReviewTripRepository.ProvinceCentre> centres = List.of(
                new ReviewTripRepository.ProvinceCentre(1.37, 103.9, "singapore"),
                new ReviewTripRepository.ProvinceCentre(1.35, 103.7, "singapore"),
                new ReviewTripRepository.ProvinceCentre(4.2, 101.0, "malaysia"),
                new ReviewTripRepository.ProvinceCentre(-0.5, 101.4, "indonesia"));

        List<ReviewTripDtos.Choice> pins = ReviewTripService.provinceChoices(singapore, centres, new Random(7));

        // Every Singapore region is within 200 km, so the decoys come from Malaysia and Indonesia.
        assertThat(pins).hasSize(3).contains(new ReviewTripDtos.Choice(1.29, 103.85),
                new ReviewTripDtos.Choice(4.2, 101.0), new ReviewTripDtos.Choice(-0.5, 101.4));
    }

    @Test
    void deckIsEmptyUntilEnoughPlacesAreFound() {
        when(reviewRepository.exploredProvinces(userId)).thenReturn(List.of());
        when(wonderRepository.findFinds(userId)).thenReturn(List.of());
        when(wonderRepository.findAllById(List.of())).thenReturn(List.of());

        ReviewTripDtos.Deck deck = service.deck(userId, 5);

        assertThat(deck.cards()).isEmpty();
        assertThat(deck.overview().learned()).isEqualTo(1);
        assertThat(deck.overview().minPlaces()).isEqualTo(ReviewTripService.MIN_PLACES);
    }

    @Test
    void guessNearALandmarkScoresThreeStarsAndAHintCapsAtTwo() {
        ReviewTripDtos.Reveal close = service.guess(userId, guess("LANDMARK", eiffelId.toString(), 48.0, 2.5));
        ReviewTripDtos.Reveal hinted = service.guess(userId,
                new ReviewTripDtos.Guess("LANDMARK", eiffelId.toString(), 48.0, 2.5, true));
        ReviewTripDtos.Reveal far = service.guess(userId, guess("LANDMARK", eiffelId.toString(), -33.9, 151.2));

        assertThat(close.stars()).isEqualTo(3);
        assertThat(close.latitude()).isEqualTo(48.8584);
        assertThat(hinted.stars()).isEqualTo(2);
        assertThat(far.stars()).isZero();
    }

    @Test
    void provinceGuessUsesItsOutline() {
        when(reviewRepository.provinceHit(eq("quang-ninh"), anyDouble(), anyDouble()))
                .thenReturn(Optional.of(new ReviewTripRepository.ProvinceHit(false, 30)));

        ReviewTripDtos.Reveal reveal = service.guess(userId, guess("PROVINCE", "quang-ninh", 21.0, 106.6));

        assertThat(reveal.inside()).isFalse();
        assertThat(reveal.distanceKm()).isEqualTo(30);
        assertThat(reveal.stars()).isEqualTo(2);
    }

    @Test
    void placesNotFoundYetCannotBeAsked() {
        assertThatThrownBy(() -> service.guess(userId, guess("WONDER", "EVEREST", 28, 87)))
                .isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.guess(userId, guess("VOLCANO", "X", 0, 0)))
                .isInstanceOf(AppException.class);
    }

    @Test
    void finishSavesProgressAndPaysStarsAsXpAndCoins() {
        when(reviewRepository.rewardedTripsSince(eq(userId), eq("MAP"), any())).thenReturn(0);
        when(coinService.earnForXp(userId, CoinService.REASON_REVIEW, tripId.toString(), 30)).thenReturn(6);

        ReviewTripDtos.FinishResult result = service.finish(userId, new ReviewTripDtos.Finish(List.of(
                guess("LANDMARK", eiffelId.toString(), 48.8, 2.3),
                guess("WONDER", "HA_LONG_BAY", 20.9, 107.2))));

        assertThat(result.stars()).isEqualTo(6);
        assertThat(result.maxStars()).isEqualTo(6);
        assertThat(result.xpAwarded()).isEqualTo(6 * ReviewTripService.XP_PER_STAR);
        assertThat(result.coinsAwarded()).isEqualTo(6);
        verify(reviewRepository).lockUser(userId);
        verify(reviewRepository).recordCard(userId, "LANDMARK", eiffelId.toString(), 3);
        verify(reviewRepository).recordCard(userId, "WONDER", "HA_LONG_BAY", 3);
        verify(userProgressService).addXp(userId, 30);
    }

    @Test
    void finishPastTheDailyLimitIsPracticeOnly() {
        when(reviewRepository.rewardedTripsSince(eq(userId), eq("MAP"), any())).thenReturn(ReviewTripService.REWARDED_TRIPS_PER_DAY);

        ReviewTripDtos.FinishResult result = service.finish(userId, new ReviewTripDtos.Finish(List.of(
                guess("LANDMARK", eiffelId.toString(), 48.8, 2.3))));

        assertThat(result.xpAwarded()).isZero();
        assertThat(result.rewardCapped()).isTrue();
        verify(reviewRepository).recordCard(userId, "LANDMARK", eiffelId.toString(), 3);
        verify(userProgressService, never()).addXp(any(), anyInt());
        verify(coinService, never()).earnForXp(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void finishRejectsTheSamePlaceTwice() {
        ReviewTripDtos.Guess g = guess("WONDER", "HA_LONG_BAY", 20.9, 107.2);

        assertThatThrownBy(() -> service.finish(userId, new ReviewTripDtos.Finish(List.of(g, g))))
                .isInstanceOf(AppException.class);
        verify(reviewRepository, never()).recordCard(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void missedAndStalePlacesWeighMore() {
        Instant now = Instant.parse("2026-10-03T00:00:00Z");
        CardStats missed = new CardStats(1, 0, 0, now);
        CardStats rememberedToday = new CardStats(3, 3, 3, now);
        CardStats rememberedLongAgo = new CardStats(3, 3, 3, now.minus(Duration.ofDays(10)));

        assertThat(ReviewTripService.weight(null, now)).isEqualTo(4);
        assertThat(ReviewTripService.weight(missed, now)).isGreaterThan(ReviewTripService.weight(rememberedToday, now));
        assertThat(ReviewTripService.weight(rememberedLongAgo, now)).isGreaterThan(ReviewTripService.weight(rememberedToday, now));
    }

    @Test
    void pickNeverRepeatsAPlace() {
        List<ReviewTripService.Place> pool = new java.util.ArrayList<>();
        for (int i = 0; i < 20; i++) {
            pool.add(new ReviewTripService.Place(ReviewTripService.Kind.WONDER, "W" + i, "W" + i, "W" + i, 0, 0,
                    null, null, null, null, null, null, null, null, null, null));
        }
        List<ReviewTripService.Place> picked = ReviewTripService.pick(pool, new HashMap<>(), 5, Instant.now(), new Random(7));

        assertThat(picked).hasSize(5).doesNotHaveDuplicates();
    }

    @Test
    void helpers() {
        assertThat(ReviewTripService.wrapLongitude(190)).isEqualTo(-170);
        assertThat(ReviewTripService.provinceStars(true, 0)).isEqualTo(3);
        assertThat(ReviewTripService.provinceStars(false, 200)).isZero();
        assertThat(ReviewTripService.shortFact("A".repeat(100) + ". " + "B".repeat(300))).isEqualTo("A".repeat(100) + ".");
        assertThat(ReviewTripService.shortFact("  ")).isNull();
    }
}
