package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.MasteryDtos;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import com.pawspath.features.user.repository.UserMasteryClaimRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Mastery tracks. Progress is derived from existing data (stamps, discoveries, login claims), so
 * nothing new is tracked; only claimed tier rewards are stored.
 */
@Service
@RequiredArgsConstructor
public class MasteryService {

    public static final String EXPLORER = "EXPLORER";
    public static final String PROVINCES = "PROVINCES";
    public static final String RESEARCHER = "RESEARCHER";
    public static final String DEDICATED = "DEDICATED";

    /** XP for bronze, silver, gold. */
    static final int[] TIER_XP = {50, 150, 400};

    /** Tier targets per track (bronze, silver, gold), in display order. */
    static final Map<String, int[]> TRACKS = new java.util.LinkedHashMap<>();
    static {
        TRACKS.put(EXPLORER, new int[]{5, 25, 75});      // passport stamps (of ~195)
        TRACKS.put(PROVINCES, new int[]{3, 10, 30});     // provinces with a discovery
        TRACKS.put(RESEARCHER, new int[]{10, 40, 120});  // discoveries in total
        TRACKS.put(DEDICATED, new int[]{7, 30, 100});    // days logged in (daily claims)
    }

    private final UserLandmarkStampRepository stampRepository;
    private final UserDiscoveryRepository discoveryRepository;
    private final UserDailyLoginRepository loginRepository;
    private final UserMasteryClaimRepository claimRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;

    @Transactional(readOnly = true)
    public MasteryDtos.State getState(UUID userId) {
        return buildState(userId);
    }

    @Transactional
    public MasteryDtos.ClaimResult claim(UUID userId, String track, int tier) {
        int[] targets = TRACKS.get(track);
        if (targets == null) throw AppException.notFound("Unknown mastery track: " + track);
        if (tier < 1 || tier > targets.length) throw AppException.badRequest("Tier must be 1-" + targets.length);
        if (valueOf(userId, track) < targets[tier - 1]) throw AppException.badRequest("Tier not reached yet");
        if (claimRepository.insertIfAbsent(userId, track, (short) tier) == 0) {
            throw AppException.conflict("Tier already claimed");
        }
        int xp = TIER_XP[tier - 1];
        userProgressService.addXp(userId, xp);
        coinService.earnForXp(userId, CoinService.REASON_MASTERY, track + ":" + tier, xp);
        return new MasteryDtos.ClaimResult(track, tier, xp, buildState(userId));
    }

    private int valueOf(UUID userId, String track) {
        long v = switch (track) {
            case EXPLORER -> stampRepository.countByUserId(userId);
            case PROVINCES -> discoveryRepository.countDistinctProvincesForUser(userId);
            case RESEARCHER -> discoveryRepository.countAllForUser(userId);
            case DEDICATED -> loginRepository.findById(userId).map(l -> (long) l.getTotalClaims()).orElse(0L);
            default -> 0L;
        };
        return (int) Math.min(v, Integer.MAX_VALUE);
    }

    private MasteryDtos.State buildState(UUID userId) {
        Set<String> claimed = claimRepository.findByUserId(userId).stream()
                .map(c -> key(c.getTrack(), c.getTier()))
                .collect(Collectors.toSet());
        List<MasteryDtos.Track> tracks = new ArrayList<>();
        TRACKS.forEach((code, targets) -> {
            int value = valueOf(userId, code);
            List<MasteryDtos.Tier> tiers = new ArrayList<>();
            for (int i = 0; i < targets.length; i++) {
                tiers.add(new MasteryDtos.Tier(i + 1, targets[i], TIER_XP[i], value >= targets[i],
                        claimed.contains(key(code, i + 1))));
            }
            tracks.add(new MasteryDtos.Track(code, value, tiers));
        });
        return new MasteryDtos.State(tracks, userProgressService.getProgress(userId));
    }

    private static String key(String track, int tier) {
        return track + "#" + tier;
    }
}
