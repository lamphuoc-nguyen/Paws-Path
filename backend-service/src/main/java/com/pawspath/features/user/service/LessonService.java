package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.LessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Earth-science lessons (Learn panel: geology, weather and climate; content in the frontend's
 * config/lessons.ts and learn.json).
 * A lesson ends with a quick check the player retries until every answer is right, so finishing it
 * is the reward condition: the first finish pays the lesson's XP and coins, repeats only keep the
 * best first-try score.
 */
@Service
@RequiredArgsConstructor
public class LessonService {

    /** Lesson code → XP for the first finish. Codes are stored, so keep them stable. */
    static final Map<String, Integer> LESSONS = Map.ofEntries(
            Map.entry("what-is-geology", 40),
            Map.entry("earth-layers", 40),
            Map.entry("plate-tectonics", 40),
            Map.entry("volcanoes", 40),
            Map.entry("earthquakes", 40),
            Map.entry("rock-types", 40),
            Map.entry("rock-cycle", 40),
            Map.entry("wind", 40),
            Map.entry("rain", 40),
            Map.entry("temperature", 40),
            Map.entry("natural-zones", 40),
            Map.entry("mountain-belts", 40),
            Map.entry("antarctica", 40),
            Map.entry("vietnam-landforms", 40),
            Map.entry("vietnam-minerals", 40),
            Map.entry("vietnam-climate", 40),
            Map.entry("delta-climate-change", 40),
            Map.entry("mekong-delta", 40),
            Map.entry("sea-islands", 40),
            Map.entry("maps", 40),
            Map.entry("earth-motion", 40),
            Map.entry("seasons", 40),
            Map.entry("weathering", 40),
            Map.entry("landforms", 40),
            Map.entry("fossils", 40),
            Map.entry("rivers", 40),
            Map.entry("oceans", 40),
            Map.entry("soils", 40),
            Map.entry("rainforests", 40),
            Map.entry("deserts", 40),
            Map.entry("vietnam-forests", 40),
            Map.entry("energy", 40)
    );

    private final LessonRepository lessonRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;

    public record Lesson(String code, int xp, boolean completed, int bestScore, int questions) {}

    public record CompleteResult(String code, boolean firstTime, int xpAwarded, int coinsAwarded,
                                 ProgressResponseDTO progress, List<Lesson> lessons) {}

    public static int count() {
        return LESSONS.size();
    }

    @Transactional(readOnly = true)
    public List<Lesson> list(UUID userId) {
        Map<String, LessonRepository.Row> done = new HashMap<>();
        for (LessonRepository.Row r : lessonRepository.findByUserId(userId)) done.put(r.code(), r);
        return LESSONS.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    LessonRepository.Row r = done.get(e.getKey());
                    return new Lesson(e.getKey(), e.getValue(), r != null, r == null ? 0 : r.bestScore(), r == null ? 0 : r.questions());
                })
                .toList();
    }

    @Transactional
    public CompleteResult complete(UUID userId, String code, int score, int questions) {
        Integer xp = LESSONS.get(code);
        if (xp == null) throw AppException.notFound("Unknown lesson: " + code);
        if (questions < 1 || questions > 20 || score < 0 || score > questions) {
            throw AppException.badRequest("score must be between 0 and questions (1-20)");
        }
        boolean first = lessonRepository.complete(userId, code, score, questions) == 1;
        ProgressResponseDTO progress;
        int coins = 0;
        if (first) {
            progress = userProgressService.addXp(userId, xp);
            coins = coinService.earnForXp(userId, CoinService.REASON_LESSON, code, xp);
        } else {
            progress = userProgressService.getProgress(userId);
        }
        return new CompleteResult(code, first, first ? xp : 0, coins, progress, list(userId));
    }
}
