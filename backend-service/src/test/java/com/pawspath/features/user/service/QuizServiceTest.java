package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.DiscoveryBookDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.QuizDtos;
import com.pawspath.features.user.repository.ReviewTripRepository;
import com.pawspath.features.user.repository.ReviewTripRepository.QuizStats;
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
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
class QuizServiceTest {

    @Mock private UserLandmarkStampRepository stampRepository;
    @Mock private LandmarkRepository landmarkRepository;
    @Mock private WonderRepository wonderRepository;
    @Mock private DiscoveryBookService discoveryBookService;
    @Mock private ReviewTripRepository reviewRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;
    @Mock private com.pawspath.features.user.repository.StickerRepository stickerRepository;

    @InjectMocks
    private QuizService service;

    private UUID userId;
    private final UUID quizId = UUID.randomUUID();
    private final List<Landmark> landmarks = new ArrayList<>();
    private Landmark eiffel;
    private final UUID buffaloId = UUID.randomUUID();
    private final Map<String, QuizStats> cards = new LinkedHashMap<>();
    private final ProgressResponseDTO progress = new ProgressResponseDTO(2, 120, 100, 250);

    private static Landmark landmark(String name, String iso, String country) {
        Landmark l = new Landmark();
        ReflectionTestUtils.setField(l, "id", UUID.randomUUID());
        ReflectionTestUtils.setField(l, "nameEn", name);
        ReflectionTestUtils.setField(l, "countryIso2", iso);
        ReflectionTestUtils.setField(l, "countryNameEn", country);
        ReflectionTestUtils.setField(l, "imageUrl", "https://img/" + iso);
        return l;
    }

    private static Wonder wonder(String code) {
        Wonder w = new Wonder();
        ReflectionTestUtils.setField(w, "code", code);
        ReflectionTestUtils.setField(w, "nameEn", code);
        ReflectionTestUtils.setField(w, "riddleEn", "Riddle of " + code);
        ReflectionTestUtils.setField(w, "imageUrl", "https://img/" + code);
        return w;
    }

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        eiffel = landmark("Eiffel Tower", "FR", "France");
        landmarks.addAll(List.of(eiffel, landmark("Taj Mahal", "IN", "India"), landmark("Colosseum", "IT", "Italy"),
                landmark("Machu Picchu", "PE", "Peru"), landmark("Petra", "JO", "Jordan")));
        when(landmarkRepository.findAll()).thenReturn(landmarks);
        UserLandmarkStampRepository.StampView stamp = new UserLandmarkStampRepository.StampView() {
            public UUID getLandmarkId() { return eiffel.getId(); }
            public String getCountryIso2() { return "FR"; }
            public Instant getStampedAt() { return Instant.now(); }
        };
        when(stampRepository.findStamps(userId)).thenReturn(List.of(stamp));

        when(wonderRepository.findAll()).thenReturn(List.of(wonder("HA_LONG_BAY"), wonder("EVEREST"), wonder("PETRA"),
                wonder("GRAND_CANYON"), wonder("SAHARA")));
        when(wonderRepository.findFinds(userId)).thenReturn(List.<Object[]>of(new Object[]{"HA_LONG_BAY", null}));

        DiscoveryBookDtos.Entry buffalo = new DiscoveryBookDtos.Entry(buffaloId, "Water Buffalo", "FAUNA",
                "/images/buffalo.png", "Strong farm helper.",
                List.of(new DiscoveryBookDtos.Place("quang-ngai", "Quảng Ngãi"), new DiscoveryBookDtos.Place("lam-dong", "Lâm Đồng")),
                List.of(new DiscoveryBookDtos.Find("quang-ngai", "Quảng Ngãi", LocalDateTime.now())), "Trâu nước", "Bạn của nhà nông.");
        DiscoveryBookDtos.Entry notFound = new DiscoveryBookDtos.Entry(UUID.randomUUID(), "Coal", "MINERAL", null, null,
                List.of(), List.of(), null, null);
        when(discoveryBookService.getBook(userId)).thenReturn(new DiscoveryBookDtos.Book(List.of(buffalo, notFound), List.of()));

        Map<String, String> provinces = new LinkedHashMap<>();
        provinces.put("quang-ngai", "Quảng Ngãi");
        provinces.put("lam-dong", "Lâm Đồng");
        provinces.put("ha-noi", "Hà Nội");
        provinces.put("hue", "Huế");
        provinces.put("can-tho", "Cần Thơ");
        when(reviewRepository.provinceNames()).thenReturn(provinces);
        when(reviewRepository.quizCards(userId)).thenReturn(cards);
        when(reviewRepository.insertTrip(eq(userId), eq("QUIZ"), anyInt(), anyInt(), anyInt())).thenReturn(quizId);
        when(userProgressService.addXp(eq(userId), anyInt())).thenReturn(progress);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
    }

    private QuizDtos.Question questionOf(QuizDtos.Deck deck, String kind) {
        return deck.questions().stream().filter(q -> q.kind().equals(kind)).findFirst().orElseThrow();
    }

    @Test
    void newItemsGetEasyQuestionsAboutOnlyWhatWasLearned() {
        QuizDtos.Deck deck = service.deck(userId, 5);

        assertThat(deck.questions()).extracting(QuizDtos.Question::ref)
                .containsExactlyInAnyOrder(eiffel.getId().toString(), "HA_LONG_BAY", buffaloId.toString());
        assertThat(deck.overview().learned()).isEqualTo(3);
        assertThat(deck.overview().species()).isEqualTo(1);

        QuizDtos.Question landmark = questionOf(deck, "LANDMARK");
        assertThat(landmark.type()).isEqualTo("LANDMARK_NAME");
        assertThat(landmark.subjectEn()).isNull(); // the name is the answer
        assertThat(landmark.options()).hasSize(3).extracting(QuizDtos.Option::value).contains(eiffel.getId().toString());
        assertThat(questionOf(deck, "WONDER").type()).isEqualTo("WONDER_NAME");
        assertThat(questionOf(deck, "SPECIES").type()).isEqualTo("SPECIES_TYPE");
    }

    @Test
    void rememberedItemsGetHarderQuestionsWithFourOptions() {
        Instant now = Instant.now();
        cards.put("LANDMARK:" + eiffel.getId(), new QuizStats(3, 3, 3, now));
        cards.put("WONDER:HA_LONG_BAY", new QuizStats(2, 2, 2, now));
        cards.put("SPECIES:" + buffaloId, new QuizStats(2, 2, 2, now));

        QuizDtos.Deck deck = service.deck(userId, 5);

        QuizDtos.Question landmark = questionOf(deck, "LANDMARK");
        assertThat(landmark.type()).isEqualTo("LANDMARK_COUNTRY");
        assertThat(landmark.subjectEn()).isEqualTo("Eiffel Tower");
        assertThat(landmark.options()).hasSize(4).extracting(QuizDtos.Option::value).contains("FR").doesNotHaveDuplicates();
        QuizDtos.Question wonder = questionOf(deck, "WONDER");
        assertThat(wonder.type()).isEqualTo("WONDER_RIDDLE");
        assertThat(wonder.promptEn()).isEqualTo("Riddle of HA_LONG_BAY");
        assertThat(wonder.imageUrl()).isNull();
        QuizDtos.Question species = questionOf(deck, "SPECIES");
        assertThat(species.type()).isEqualTo("SPECIES_PLACE");
        // Lâm Đồng also has buffaloes, so it can't be a wrong option.
        assertThat(species.options()).extracting(QuizDtos.Option::value)
                .containsExactlyInAnyOrder("quang-ngai", "ha-noi", "hue", "can-tho");
        assertThat(deck.overview().mastered()).isEqualTo(1);
    }

    /** Buffaloes do well in Quảng Ngãi (found there) and Lâm Đồng (not found there); ducks in Quảng Ngãi. */
    private void withReasons() {
        Map<String, ReviewTripRepository.QuizReason> reasons = new LinkedHashMap<>();
        for (String[] r : new String[][]{{"DELTA_SILT", "WATER"}, {"WETLANDS", "WATER"}, {"COOL_MISTY", "HIGHLAND"},
                {"BASALT_PLATEAU", "HIGHLAND"}, {"STEEP_FIELDS", "ROCKY"}, {"LIMESTONE_CLIFFS", "ROCKY"}, {"HOT_DRY_WIND", "HOT"}}) {
            reasons.put(r[0], new ReviewTripRepository.QuizReason(r[0], r[1], "Because " + r[0], "Vì " + r[0]));
        }
        when(reviewRepository.quizReasons()).thenReturn(reasons);
        Map<String, ReviewTripRepository.SpeciesPlaceReason> places = new LinkedHashMap<>();
        for (ReviewTripRepository.SpeciesPlaceReason r : List.of(
                new ReviewTripRepository.SpeciesPlaceReason(buffaloId.toString(), "quang-ngai", "STEEP_FIELDS", "Steep fields.", "Ruộng dốc."),
                new ReviewTripRepository.SpeciesPlaceReason(buffaloId.toString(), "lam-dong", "COOL_MISTY", "Cool.", "Mát."),
                new ReviewTripRepository.SpeciesPlaceReason(UUID.randomUUID().toString(), "quang-ngai", "WETLANDS", "Ponds.", "Ao."))) {
            places.put(r.speciesId() + ":" + r.provinceSlug(), r);
        }
        when(reviewRepository.speciesPlaceReasons()).thenReturn(places);
    }

    /** Quảng Ngãi (where the buffalo was found) is on the coast. */
    private void withRegions() {
        Map<String, ReviewTripRepository.Region> regions = new LinkedHashMap<>();
        for (String code : List.of("COAST", "DELTA", "HIGHLANDS", "KARST", "MOUNTAINS")) {
            regions.put(code, new ReviewTripRepository.Region(code, "Region " + code, "Vùng " + code, "land of " + code, "đất " + code));
        }
        when(reviewRepository.regions()).thenReturn(regions);
        when(reviewRepository.provinceRegions()).thenReturn(Map.of("quang-ngai", "COAST", "ha-noi", "DELTA", "lam-dong", "HIGHLANDS"));
    }

    @Test
    void speciesTheKidKnowsGetRegionQuestionsAboutWhereTheyFoundIt() {
        withRegions();
        cards.put("SPECIES:" + buffaloId, new QuizStats(1, 1, 1, Instant.now()));

        QuizDtos.Question species = questionOf(service.deck(userId, 5), "SPECIES");

        assertThat(species.type()).isEqualTo("SPECIES_REGION");
        assertThat(species.place()).isEqualTo("Quảng Ngãi");
        assertThat(species.options()).hasSize(3).extracting(QuizDtos.Option::value)
                .contains("quang-ngai:COAST").doesNotHaveDuplicates()
                .allMatch(v -> v.startsWith("quang-ngai:"));
    }

    @Test
    void newSpeciesStillGetTheEasyTypeQuestion() {
        withRegions();

        assertThat(questionOf(service.deck(userId, 5), "SPECIES").type()).isEqualTo("SPECIES_TYPE");
    }

    @Test
    void regionAnswersAreCheckedForTheProvinceAsked() {
        withRegions();
        String ref = buffaloId.toString();

        QuizDtos.Result right = service.answer(userId, new QuizDtos.Answer("SPECIES_REGION", ref, "quang-ngai:COAST"));
        QuizDtos.Result wrong = service.answer(userId, new QuizDtos.Answer("SPECIES_REGION", ref, "quang-ngai:DELTA"));

        assertThat(right.correct()).isTrue();
        assertThat(right.factEn()).isEqualTo("Quảng Ngãi: land of COAST.");
        assertThat(wrong.correct()).isFalse();
        assertThat(wrong.answer()).isEqualTo("quang-ngai:COAST");
        assertThat(wrong.answerLabelVi()).isEqualTo("Vùng COAST");
        // Hà Nội has a region, but the kid never found a buffalo there.
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("SPECIES_REGION", ref, "ha-noi:DELTA")))
                .isInstanceOf(AppException.class);
    }

    @Test
    void masteredSpeciesGetWhyQuestionsWithReasonsThatDontHalfFit() {
        withReasons();
        cards.put("SPECIES:" + buffaloId, new QuizStats(3, 3, 3, Instant.now()));

        QuizDtos.Question species = questionOf(service.deck(userId, 5), "SPECIES");

        assertThat(species.type()).isEqualTo("SPECIES_WHY");
        assertThat(species.subjectEn()).isEqualTo("Water Buffalo");
        assertThat(species.place()).isEqualTo("Quảng Ngãi");
        // Not the other ROCKY reason, not the buffalo's Lâm Đồng reason, not the ducks' Quảng Ngãi reason.
        assertThat(species.options()).extracting(QuizDtos.Option::value).containsExactlyInAnyOrder(
                "quang-ngai:STEEP_FIELDS", "quang-ngai:DELTA_SILT", "quang-ngai:BASALT_PLATEAU", "quang-ngai:HOT_DRY_WIND");
        assertThat(species.options()).extracting(QuizDtos.Option::labelVi).contains("Vì STEEP_FIELDS");
    }

    @Test
    void masteredSpeciesWithoutAReasonStillGetWhereQuestions() {
        cards.put("SPECIES:" + buffaloId, new QuizStats(3, 3, 3, Instant.now()));

        assertThat(questionOf(service.deck(userId, 5), "SPECIES").type()).isEqualTo("SPECIES_PLACE");
    }

    @Test
    void whyAnswersAreCheckedForTheProvinceAsked() {
        withReasons();
        String ref = buffaloId.toString();

        QuizDtos.Result right = service.answer(userId, new QuizDtos.Answer("SPECIES_WHY", ref, "quang-ngai:STEEP_FIELDS"));
        QuizDtos.Result wrong = service.answer(userId, new QuizDtos.Answer("SPECIES_WHY", ref, "quang-ngai:HOT_DRY_WIND"));

        assertThat(right.correct()).isTrue();
        assertThat(right.factVi()).isEqualTo("Ruộng dốc.");
        assertThat(wrong.correct()).isFalse();
        assertThat(wrong.answer()).isEqualTo("quang-ngai:STEEP_FIELDS");
        assertThat(wrong.answerLabelEn()).isEqualTo("Because STEEP_FIELDS");
        // Lâm Đồng has a reason, but the kid never found a buffalo there.
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("SPECIES_WHY", ref, "lam-dong:COOL_MISTY")))
                .isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("SPECIES_WHY", ref, "STEEP_FIELDS")))
                .isInstanceOf(AppException.class);
    }

    @Test
    void answersAreCheckedOnTheServer() {
        QuizDtos.Result right = service.answer(userId, new QuizDtos.Answer("LANDMARK_COUNTRY", eiffel.getId().toString(), "FR"));
        QuizDtos.Result wrong = service.answer(userId, new QuizDtos.Answer("SPECIES_PLACE", buffaloId.toString(), "ha-noi"));
        QuizDtos.Result type = service.answer(userId, new QuizDtos.Answer("SPECIES_TYPE", buffaloId.toString(), "FAUNA"));

        assertThat(right.correct()).isTrue();
        assertThat(right.answerLabelEn()).isEqualTo("France");
        assertThat(wrong.correct()).isFalse();
        assertThat(wrong.answer()).isEqualTo("quang-ngai");
        assertThat(wrong.answerLabelVi()).isEqualTo("Quảng Ngãi");
        assertThat(type.correct()).isTrue();
        assertThat(type.factEn()).isEqualTo("Strong farm helper.");
        assertThat(type.factVi()).isEqualTo("Bạn của nhà nông.");
    }

    @Test
    void thingsNotLearnedCannotBeAsked() {
        UUID taj = landmarks.get(1).getId();
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("LANDMARK_NAME", taj.toString(), taj.toString())))
                .isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("WONDER_NAME", "EVEREST", "EVEREST")))
                .isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.answer(userId, new QuizDtos.Answer("CAPITALS", "x", "y")))
                .isInstanceOf(AppException.class);
    }

    @Test
    void finishMovesMemoryLevelsAndPaysRightAnswers() {
        cards.put("WONDER:HA_LONG_BAY", new QuizStats(2, 2, 2, Instant.now()));
        when(reviewRepository.rewardedTripsSince(eq(userId), eq("QUIZ"), any())).thenReturn(0);
        when(coinService.earnForXp(userId, CoinService.REASON_QUIZ, quizId.toString(), 10)).thenReturn(2);

        QuizDtos.FinishResult result = service.finish(userId, new QuizDtos.Finish(List.of(
                new QuizDtos.Answer("LANDMARK_NAME", eiffel.getId().toString(), eiffel.getId().toString()),
                new QuizDtos.Answer("WONDER_RIDDLE", "HA_LONG_BAY", "EVEREST"))));

        assertThat(result.correct()).isEqualTo(1);
        assertThat(result.total()).isEqualTo(2);
        assertThat(result.xpAwarded()).isEqualTo(QuizService.XP_PER_CORRECT);
        assertThat(result.coinsAwarded()).isEqualTo(2);
        assertThat(result.rounds().get(0).levelAfter()).isEqualTo(1);
        assertThat(result.rounds().get(1).levelBefore()).isEqualTo(2);
        assertThat(result.rounds().get(1).levelAfter()).isEqualTo(1);
        verify(reviewRepository).lockUser(userId);
        verify(reviewRepository).recordQuizCard(userId, "LANDMARK", eiffel.getId().toString(), 1, true);
        verify(reviewRepository).recordQuizCard(userId, "WONDER", "HA_LONG_BAY", 1, false);
    }

    @Test
    void finishGivesAStickerForEachNewlyMasteredItem() {
        when(stickerRepository.collect(userId, QuizService.MASTERED_LEVEL))
                .thenReturn(List.of(new com.pawspath.features.user.repository.StickerRepository.Earned("LANDMARK", eiffel.getId().toString())));

        QuizDtos.FinishResult result = service.finish(userId, new QuizDtos.Finish(List.of(
                new QuizDtos.Answer("LANDMARK_NAME", eiffel.getId().toString(), eiffel.getId().toString()))));

        assertThat(result.newStickers()).singleElement().satisfies(s -> {
            assertThat(s.ref()).isEqualTo(eiffel.getId().toString());
            assertThat(s.imageUrl()).isEqualTo("https://img/FR");
        });
        verify(coinService).earn(userId, CoinService.REASON_STICKER, "LANDMARK:" + eiffel.getId(), QuizService.STICKER_COINS);
    }

    @Test
    void finishPastTheDailyLimitIsPracticeOnly() {
        when(reviewRepository.rewardedTripsSince(eq(userId), eq("QUIZ"), any())).thenReturn(QuizService.REWARDED_QUIZZES_PER_DAY);

        QuizDtos.FinishResult result = service.finish(userId, new QuizDtos.Finish(List.of(
                new QuizDtos.Answer("SPECIES_TYPE", buffaloId.toString(), "FAUNA"))));

        assertThat(result.xpAwarded()).isZero();
        assertThat(result.rewardCapped()).isTrue();
        verify(reviewRepository).recordQuizCard(userId, "SPECIES", buffaloId.toString(), 1, true);
        verify(coinService, never()).earnForXp(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void finishRejectsTheSameItemTwice() {
        QuizDtos.Answer a = new QuizDtos.Answer("WONDER_NAME", "HA_LONG_BAY", "HA_LONG_BAY");
        QuizDtos.Answer b = new QuizDtos.Answer("WONDER_RIDDLE", "HA_LONG_BAY", "HA_LONG_BAY");

        assertThatThrownBy(() -> service.finish(userId, new QuizDtos.Finish(List.of(a, b)))).isInstanceOf(AppException.class);
        verify(reviewRepository, never()).recordQuizCard(any(), anyString(), anyString(), anyInt(), any(Boolean.class));
    }

    @Test
    void deckIsEmptyUntilEnoughIsLearned() {
        when(stampRepository.findStamps(userId)).thenReturn(List.of());
        when(wonderRepository.findFinds(userId)).thenReturn(List.of());

        QuizDtos.Deck deck = service.deck(userId, 5);

        assertThat(deck.questions()).isEmpty();
        assertThat(deck.overview().learned()).isEqualTo(1);
    }

    @Test
    void topicsAreOnlyThingsTheKidLearned() {
        List<QuizDtos.Topic> topics = service.topics(userId, 8);

        assertThat(topics).extracting(QuizDtos.Topic::nameEn)
                .containsExactlyInAnyOrder("Eiffel Tower", "HA_LONG_BAY", "Water Buffalo");
    }

    @Test
    void levelsAndWeights() {
        Instant now = Instant.parse("2026-10-03T00:00:00Z");
        assertThat(QuizService.nextLevel(5, true)).isEqualTo(5);
        assertThat(QuizService.nextLevel(0, false)).isZero();
        assertThat(QuizService.weight(null, now)).isEqualTo(5);
        assertThat(QuizService.weight(new QuizStats(0, 1, 0, now), now))
                .isGreaterThan(QuizService.weight(new QuizStats(4, 4, 4, now), now));
        assertThat(QuizService.weight(new QuizStats(4, 4, 4, now.minus(Duration.ofDays(8))), now))
                .isGreaterThan(QuizService.weight(new QuizStats(4, 4, 4, now), now));
        assertThat(QuizService.icon("icons/elephant.png")).isNull();
    }
}
