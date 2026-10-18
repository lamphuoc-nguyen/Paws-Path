package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.ProvinceRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.AdvancementDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserDailyLogin;
import com.pawspath.features.user.repository.UserAdvancementClaimRepository;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import com.pawspath.features.user.repository.UserMasteryClaimRepository;
import com.pawspath.features.user.repository.LessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Advancement trees (Explorer, Naturalist, Geologist, Dedication). Progress is derived from
 * existing data, so nothing new is tracked; claimed rewards are stored in user_advancement_claims.
 */
@Service
@RequiredArgsConstructor
public class AdvancementService {

    public enum Metric { WONDERS, STAMPS, PROVINCES, VIETNAM_PROVINCES, COUNTRIES, EUROPE_COUNTRIES, ASIA_COUNTRIES, DISCOVERIES, NATURE, FLORA, FAUNA, MINERALS, LAYERS, LOGIN_DAYS, BEST_STREAK, SHIELDS_USED, LEVEL, MEDALS, LESSONS }

    /** target == null means "all of them" (resolved from the catalog at runtime). */
    record Def(String code, String tab, String parent, String frame, Metric metric, Integer target, int xp) {}

    static final List<String> TABS = List.of("EXPLORER", "NATURALIST", "GEOLOGIST", "DEDICATION");

    /** Parents always come before their children; codes are stable (they are stored on claim). */
    static final List<Def> DEFS = List.of(
            // Explorer: landmarks and provinces
            new Def("EXP_FIRST_STAMP", "EXPLORER", null, "TASK", Metric.STAMPS, 1, 20),
            new Def("EXP_STAMPS_10", "EXPLORER", "EXP_FIRST_STAMP", "TASK", Metric.STAMPS, 10, 50),
            new Def("EXP_STAMPS_50", "EXPLORER", "EXP_STAMPS_10", "GOAL", Metric.STAMPS, 50, 100),
            new Def("EXP_STAMPS_ALL", "EXPLORER", "EXP_STAMPS_50", "CHALLENGE", Metric.STAMPS, null, 300),
            new Def("EXP_WONDER_1", "EXPLORER", "EXP_FIRST_STAMP", "TASK", Metric.WONDERS, 1, 40),
            new Def("EXP_WONDERS_10", "EXPLORER", "EXP_WONDER_1", "GOAL", Metric.WONDERS, 10, 120),
            new Def("EXP_WONDERS_ALL", "EXPLORER", "EXP_WONDERS_10", "CHALLENGE", Metric.WONDERS, null, 300),
            new Def("EXP_PROVINCE_1", "EXPLORER", "EXP_FIRST_STAMP", "TASK", Metric.PROVINCES, 1, 20),
            new Def("EXP_PROVINCES_10", "EXPLORER", "EXP_PROVINCE_1", "GOAL", Metric.PROVINCES, 10, 80),
            new Def("EXP_PROVINCES_ALL", "EXPLORER", "EXP_PROVINCES_10", "CHALLENGE", Metric.VIETNAM_PROVINCES, null, 250),
            // Explorer: countries (Southeast Asia, V47) and Europe (V49)
            new Def("EXP_COUNTRIES_3", "EXPLORER", "EXP_PROVINCE_1", "TASK", Metric.COUNTRIES, 3, 60),
            new Def("EXP_COUNTRIES_10", "EXPLORER", "EXP_COUNTRIES_3", "GOAL", Metric.COUNTRIES, 10, 150),
            new Def("EXP_COUNTRIES_ALL", "EXPLORER", "EXP_COUNTRIES_10", "CHALLENGE", Metric.COUNTRIES, null, 400),
            new Def("EXP_EUROPE_1", "EXPLORER", "EXP_PROVINCE_1", "TASK", Metric.EUROPE_COUNTRIES, 1, 40),
            new Def("EXP_EUROPE_ALL", "EXPLORER", "EXP_EUROPE_1", "GOAL", Metric.EUROPE_COUNTRIES, null, 200),
            new Def("EXP_ASIA_ALL", "EXPLORER", "EXP_COUNTRIES_10", "CHALLENGE", Metric.ASIA_COUNTRIES, null, 300),
            // Naturalist: plants and animals
            new Def("NAT_FIRST", "NATURALIST", null, "TASK", Metric.NATURE, 1, 20),
            new Def("NAT_FLORA_5", "NATURALIST", "NAT_FIRST", "TASK", Metric.FLORA, 5, 40),
            new Def("NAT_FLORA_ALL", "NATURALIST", "NAT_FLORA_5", "CHALLENGE", Metric.FLORA, null, 200),
            new Def("NAT_FAUNA_3", "NATURALIST", "NAT_FIRST", "TASK", Metric.FAUNA, 3, 40),
            new Def("NAT_FAUNA_ALL", "NATURALIST", "NAT_FAUNA_3", "CHALLENGE", Metric.FAUNA, null, 150),
            // Geologist: soil layers, minerals, field work
            new Def("GEO_FIRST_LAYER", "GEOLOGIST", null, "TASK", Metric.LAYERS, 1, 20),
            new Def("GEO_ALL_LAYERS", "GEOLOGIST", "GEO_FIRST_LAYER", "GOAL", Metric.LAYERS, null, 60),
            new Def("GEO_FIRST_MINERAL", "GEOLOGIST", "GEO_FIRST_LAYER", "TASK", Metric.MINERALS, 1, 30),
            new Def("GEO_MINERALS_ALL", "GEOLOGIST", "GEO_FIRST_MINERAL", "CHALLENGE", Metric.MINERALS, null, 150),
            new Def("GEO_DISCOVERIES_25", "GEOLOGIST", "GEO_FIRST_LAYER", "TASK", Metric.DISCOVERIES, 25, 60),
            new Def("GEO_DISCOVERIES_100", "GEOLOGIST", "GEO_DISCOVERIES_25", "GOAL", Metric.DISCOVERIES, 100, 150),
            // Geologist: lessons in the Learn panel
            new Def("GEO_FIRST_LESSON", "GEOLOGIST", "GEO_FIRST_LAYER", "TASK", Metric.LESSONS, 1, 20),
            new Def("GEO_LESSONS_ALL", "GEOLOGIST", "GEO_FIRST_LESSON", "GOAL", Metric.LESSONS, null, 80),
            // Dedication: logins, streaks, levels, medals
            new Def("DED_FIRST_LOGIN", "DEDICATION", null, "TASK", Metric.LOGIN_DAYS, 1, 20),
            new Def("DED_STREAK_3", "DEDICATION", "DED_FIRST_LOGIN", "TASK", Metric.BEST_STREAK, 3, 40),
            new Def("DED_STREAK_7", "DEDICATION", "DED_STREAK_3", "GOAL", Metric.BEST_STREAK, 7, 80),
            new Def("DED_STREAK_30", "DEDICATION", "DED_STREAK_7", "CHALLENGE", Metric.BEST_STREAK, 30, 300),
            new Def("DED_SHIELD", "DEDICATION", "DED_STREAK_3", "TASK", Metric.SHIELDS_USED, 1, 30),
            new Def("DED_LEVEL_5", "DEDICATION", "DED_FIRST_LOGIN", "TASK", Metric.LEVEL, 5, 60),
            new Def("DED_LEVEL_10", "DEDICATION", "DED_LEVEL_5", "GOAL", Metric.LEVEL, 10, 150),
            new Def("DED_FIRST_MEDAL", "DEDICATION", "DED_LEVEL_5", "TASK", Metric.MEDALS, 1, 40)
    );

    private static final String VIETNAM = "viet-nam";
    private static final String EUROPE = "EU";
    private static final String ASIA = "AS";

    static final Map<String, Def> BY_CODE = DEFS.stream().collect(Collectors.toMap(Def::code, Function.identity()));

    private final UserLandmarkStampRepository stampRepository;
    private final UserDiscoveryRepository discoveryRepository;
    private final UserDailyLoginRepository loginRepository;
    private final UserMasteryClaimRepository medalRepository;
    private final LessonRepository lessonRepository;
    private final UserAdvancementClaimRepository claimRepository;
    private final LandmarkRepository landmarkRepository;
    private final WonderRepository wonderRepository;
    private final ProvinceRepository provinceRepository;
    private final DiscoveryBookService discoveryBookService;
    private final UserProgressService userProgressService;
    private final CoinService coinService;

    @Transactional(readOnly = true)
    public AdvancementDtos.State getState(UUID userId) {
        ProgressResponseDTO progress = userProgressService.getProgress(userId);
        return buildState(userId, metrics(userId, progress), progress);
    }

    @Transactional
    public AdvancementDtos.ClaimResult claim(UUID userId, String code) {
        Def def = BY_CODE.get(code);
        if (def == null) throw AppException.notFound("Unknown advancement: " + code);
        ProgressResponseDTO progress = userProgressService.getProgress(userId);
        Map<Metric, Integer> values = metrics(userId, progress);
        Map<Metric, Integer> totals = totals();
        if (values.get(def.metric()) < targetOf(def, totals)) throw AppException.badRequest("Advancement not reached yet");
        if (claimRepository.insertIfAbsent(userId, code) == 0) throw AppException.conflict("Advancement already claimed");
        ProgressResponseDTO after = userProgressService.addXp(userId, def.xp());
        coinService.earnForXp(userId, CoinService.REASON_ADVANCEMENT, code, def.xp());
        return new AdvancementDtos.ClaimResult(code, def.xp(), buildState(userId, values, after));
    }

    /** Current progress values (also used by BadgeService for geology badges). */
    @Transactional(readOnly = true)
    public Map<Metric, Integer> currentMetrics(UUID userId) {
        return metrics(userId, userProgressService.getProgress(userId));
    }

    /** How many exist in total (for "all of them" goals). */
    @Transactional(readOnly = true)
    public int totalFor(Metric metric) {
        return Math.max(1, totals().getOrDefault(metric, 1));
    }

    // ── internals ───────────────────────────────────────────────────────────

    private AdvancementDtos.State buildState(UUID userId, Map<Metric, Integer> values, ProgressResponseDTO progress) {
        Map<Metric, Integer> totals = totals();
        Set<String> claimed = new HashSet<>(claimRepository.findCodesByUserId(userId));
        Set<String> reached = new HashSet<>();
        List<AdvancementDtos.Advancement> list = DEFS.stream().map(d -> {
            int target = targetOf(d, totals);
            int value = values.get(d.metric());
            boolean isReached = value >= target;
            if (isReached) reached.add(d.code());
            // DEFS lists parents first, so the parent's reached flag is already known here.
            boolean unlocked = d.parent() == null || reached.contains(d.parent());
            return new AdvancementDtos.Advancement(d.code(), d.tab(), d.parent(), d.frame(), d.metric().name(),
                    target, Math.min(value, target), d.xp(), unlocked, isReached, claimed.contains(d.code()));
        }).toList();
        return new AdvancementDtos.State(TABS, list, progress);
    }

    private static int targetOf(Def d, Map<Metric, Integer> totals) {
        return d.target() != null ? d.target() : Math.max(1, totals.getOrDefault(d.metric(), 1));
    }

    private Map<Metric, Integer> totals() {
        Map<String, Integer> catalog = discoveryBookService.catalogCountByType();
        Map<Metric, Integer> t = new EnumMap<>(Metric.class);
        t.put(Metric.STAMPS, (int) landmarkRepository.count());
        t.put(Metric.WONDERS, (int) wonderRepository.count());
        t.put(Metric.PROVINCES, (int) provinceRepository.count());
        t.put(Metric.VIETNAM_PROVINCES, (int) provinceRepository.countInCountry(VIETNAM));
        t.put(Metric.COUNTRIES, (int) provinceRepository.countExplorableCountries());
        t.put(Metric.EUROPE_COUNTRIES, (int) provinceRepository.countExplorableCountriesIn(EUROPE));
        t.put(Metric.ASIA_COUNTRIES, (int) provinceRepository.countExplorableCountriesIn(ASIA));
        t.put(Metric.FLORA, catalog.getOrDefault("FLORA", 0));
        t.put(Metric.FAUNA, catalog.getOrDefault("FAUNA", 0));
        t.put(Metric.MINERALS, catalog.getOrDefault("MINERAL", 0));
        t.put(Metric.LAYERS, DiscoveryBookService.LAYER_IDS.size());
        t.put(Metric.LESSONS, LessonService.count());
        return t;
    }

    private Map<Metric, Integer> metrics(UUID userId, ProgressResponseDTO progress) {
        Map<String, Integer> found = discoveryBookService.discoveredCountByType(userId);
        UserDailyLogin login = loginRepository.findById(userId).orElse(null);
        Map<Metric, Integer> m = new EnumMap<>(Metric.class);
        m.put(Metric.STAMPS, (int) stampRepository.countByUserId(userId));
        m.put(Metric.WONDERS, (int) wonderRepository.countFinds(userId));
        m.put(Metric.PROVINCES, (int) discoveryRepository.countDistinctProvincesForUser(userId));
        m.put(Metric.VIETNAM_PROVINCES, (int) discoveryRepository.countDistinctProvincesInCountryForUser(userId, VIETNAM));
        m.put(Metric.COUNTRIES, (int) discoveryRepository.countDistinctCountriesForUser(userId));
        m.put(Metric.EUROPE_COUNTRIES, (int) discoveryRepository.countDistinctCountriesInContinentForUser(userId, EUROPE));
        m.put(Metric.ASIA_COUNTRIES, (int) discoveryRepository.countDistinctCountriesInContinentForUser(userId, ASIA));
        m.put(Metric.DISCOVERIES, (int) discoveryRepository.countAllForUser(userId));
        m.put(Metric.FLORA, found.getOrDefault("FLORA", 0));
        m.put(Metric.FAUNA, found.getOrDefault("FAUNA", 0));
        m.put(Metric.NATURE, found.getOrDefault("FLORA", 0) + found.getOrDefault("FAUNA", 0));
        m.put(Metric.MINERALS, found.getOrDefault("MINERAL", 0));
        m.put(Metric.LAYERS, discoveryBookService.discoveredLayerCount(userId));
        m.put(Metric.LOGIN_DAYS, login == null ? 0 : login.getTotalClaims());
        m.put(Metric.BEST_STREAK, login == null ? 0 : login.getBestStreak());
        m.put(Metric.SHIELDS_USED, login == null ? 0 : login.getShieldsUsedTotal());
        m.put(Metric.LEVEL, progress.getCurrentLevel());
        m.put(Metric.MEDALS, (int) medalRepository.countByUserId(userId));
        m.put(Metric.LESSONS, (int) lessonRepository.countByUserId(userId));
        return m;
    }
}
