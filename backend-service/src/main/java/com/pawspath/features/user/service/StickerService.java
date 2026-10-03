package com.pawspath.features.user.service;

import com.pawspath.features.user.dto.StickerDtos;
import com.pawspath.features.user.repository.ReviewTripRepository;
import com.pawspath.features.user.repository.ReviewTripRepository.QuizStats;
import com.pawspath.features.user.repository.StickerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * The sticker album and the Paws companion. Every thing the player learned has a slot; its sticker
 * is earned by mastering it in Memory Quiz. The companion grows as the album fills up.
 */
@Service
@RequiredArgsConstructor
public class StickerService {

    /** Album page order: landmarks by continent (Asia first, home for most players), then the rest. */
    static final List<String> PAGES = List.of("ASIA", "EUROPE", "AFRICA", "NORTH_AMERICA", "SOUTH_AMERICA",
            "OCEANIA", "ANTARCTICA", "WONDERS", "NATURE");

    /** Stickers needed for each companion stage (a new trick each time). */
    static final int[] COMPANION_STAGES = {0, 3, 8, 15, 25};

    /** Country (ISO 3166-1 alpha-2) to continent, for the landmark pages. */
    static final Map<String, String> CONTINENTS = loadContinents();

    private final QuizService quizService;
    private final StickerRepository stickerRepository;
    private final ReviewTripRepository reviewRepository;

    /** The album (collecting any sticker already earned but not yet given, e.g. from before the album existed). */
    @Transactional
    public StickerDtos.Album album(UUID userId) {
        QuizService.Learned learned = quizService.learned(userId);
        quizService.collectStickers(userId, learned);
        Map<String, Instant> earned = stickerRepository.earned(userId);
        Map<String, QuizStats> stats = reviewRepository.quizCards(userId);

        Map<String, List<StickerDtos.Sticker>> pages = new LinkedHashMap<>();
        PAGES.forEach(p -> pages.put(p, new ArrayList<>()));
        for (QuizService.Item i : learned.items()) {
            StickerDtos.Sticker s = new StickerDtos.Sticker(i.kind().name(), i.ref(), i.nameEn(), i.nameVi(),
                    QuizService.imageOf(i, learned), QuizService.level(stats.get(i.key())), earned.get(i.key()));
            pages.get(page(i, learned)).add(s);
        }

        Comparator<StickerDtos.Sticker> order = Comparator
                .comparing((StickerDtos.Sticker s) -> s.earnedAt() == null)
                .thenComparing(StickerDtos.Sticker::level, Comparator.reverseOrder())
                .thenComparing(StickerDtos.Sticker::nameEn, String.CASE_INSENSITIVE_ORDER);
        List<StickerDtos.Page> out = new ArrayList<>();
        int total = 0, got = 0;
        for (var e : pages.entrySet()) {
            if (e.getValue().isEmpty()) continue;
            e.getValue().sort(order);
            int n = (int) e.getValue().stream().filter(s -> s.earnedAt() != null).count();
            out.add(new StickerDtos.Page(e.getKey(), e.getValue(), n));
            total += e.getValue().size();
            got += n;
        }
        return new StickerDtos.Album(out, got, total, QuizService.MASTERED_LEVEL, companion(earned.size()));
    }

    static StickerDtos.Companion companion(int stickers) {
        int stage = 0;
        while (stage + 1 < COMPANION_STAGES.length && stickers >= COMPANION_STAGES[stage + 1]) stage++;
        Integer nextAt = stage + 1 < COMPANION_STAGES.length ? COMPANION_STAGES[stage + 1] : null;
        return new StickerDtos.Companion(stage, stickers, nextAt);
    }

    static String page(QuizService.Item item, QuizService.Learned learned) {
        return switch (item.kind()) {
            case LANDMARK -> CONTINENTS.getOrDefault(
                    learned.landmarks().get(UUID.fromString(item.ref())).getCountryIso2(), "ASIA");
            case WONDER -> "WONDERS";
            case SPECIES -> "NATURE";
        };
    }

    private static Map<String, String> loadContinents() {
        Map<String, String> out = new HashMap<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(
                new ClassPathResource("data/country-continents.csv").getInputStream(), StandardCharsets.UTF_8))) {
            r.lines().filter(l -> !l.isBlank() && !l.startsWith("#")).forEach(l -> {
                String[] parts = l.split(",");
                out.put(parts[0].trim(), parts[1].trim());
            });
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return Map.copyOf(out);
    }
}
