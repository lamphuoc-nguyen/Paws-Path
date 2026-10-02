package com.pawspath.features.user.service;

import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.service.AdvancementService.Metric;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class BadgeServiceTest {

    @Mock private AdvancementService advancementService;
    @Mock private WonderRepository wonderRepository;

    @InjectMocks
    private BadgeService service;

    private final UUID userId = UUID.randomUUID();
    private final Map<Metric, Integer> metrics = new EnumMap<>(Metric.class);

    @BeforeEach
    void setUp() {
        when(advancementService.currentMetrics(userId)).thenReturn(metrics);
        when(advancementService.totalFor(Metric.LAYERS)).thenReturn(4);
        when(advancementService.totalFor(Metric.MINERALS)).thenReturn(12);
        when(wonderRepository.findFinds(userId)).thenReturn(List.of());
    }

    @Test
    void sixteenGeologyBadgesAllStartLocked() {
        List<BadgeService.Progress> badges = service.geology(userId);

        assertThat(badges).hasSize(16);
        assertThat(badges).noneMatch(BadgeService.Progress::unlocked);
        assertThat(badges).allMatch(b -> b.code().startsWith("BADGE_GEO_"));
    }

    @Test
    void metricBadgesUnlockAtTheirTargetAndAllMeansTheWholeCatalog() {
        metrics.put(Metric.DISCOVERIES, 1);
        metrics.put(Metric.LAYERS, 3);

        Map<String, BadgeService.Progress> byCode = byCode();
        assertThat(byCode.get("BADGE_GEO_EXPLORER").unlocked()).isTrue();
        assertThat(byCode.get("BADGE_GEO_SEDIMENT").unlocked()).isFalse();
        assertThat(byCode.get("BADGE_GEO_SEDIMENT").target()).isEqualTo(4);

        metrics.put(Metric.LAYERS, 4);
        assertThat(byCode().get("BADGE_GEO_SEDIMENT").unlocked()).isTrue();
    }

    @Test
    void wonderBadgesCountOnlyTheirOwnWonders() {
        when(wonderRepository.findFinds(userId)).thenReturn(List.of(
                new Object[]{"PARICUTIN", null}, new Object[]{"EVEREST", null}, new Object[]{"SAHARA", null}));

        Map<String, BadgeService.Progress> byCode = byCode();
        assertThat(byCode.get("BADGE_GEO_VOLCANO").unlocked()).isTrue();      // Parícutin is a volcano
        assertThat(byCode.get("BADGE_GEO_MOUNTAINS").value()).isEqualTo(1);   // Everest only, needs 2
        assertThat(byCode.get("BADGE_GEO_MOUNTAINS").unlocked()).isFalse();
        assertThat(service.isUnlocked(userId, "BADGE_GEO_VOLCANO")).isTrue();
    }

    private Map<String, BadgeService.Progress> byCode() {
        return service.geology(userId).stream().collect(Collectors.toMap(BadgeService.Progress::code, p -> p));
    }
}
