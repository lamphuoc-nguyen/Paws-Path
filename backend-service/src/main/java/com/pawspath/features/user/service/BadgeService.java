package com.pawspath.features.user.service;

import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.service.AdvancementService.Metric;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Geology badges (title plates) are earned by learning, never bought. Each one is unlocked by a
 * progress value the game already tracks, or by finding a set of hidden wonders that show that
 * piece of geology (volcanoes, erosion, plate tectonics, coasts…). Nothing new is stored: a
 * badge is unlocked whenever its value reaches the target.
 */
@Service
@RequiredArgsConstructor
public class BadgeService {

    /** Unlock rule: either a metric (target null = "all of them") or a set of wonders. */
    record Def(String code, Metric metric, Integer target, Set<String> wonders, int wonderTarget) {
        static Def metric(String code, Metric metric, Integer target) {
            return new Def(code, metric, target, Set.of(), 0);
        }

        static Def wonders(String code, int target, String... codes) {
            return new Def(code, null, null, Set.of(codes), target);
        }
    }

    public record Progress(String code, int value, int target, boolean unlocked) {
    }

    static final String PREFIX = "BADGE_GEO_";

    static final List<Def> GEOLOGY = List.of(
            Def.metric("BADGE_GEO_EXPLORER", Metric.DISCOVERIES, 1),          // Thám Hiểm Địa Chất
            Def.metric("BADGE_GEO_EARTH", Metric.LEVEL, 5),                   // Hiểu Về Trái Đất
            Def.wonders("BADGE_GEO_VOLCANO", 1, "PARICUTIN", "MOUNT_FUJI", "KILIMANJARO"), // Sức Mạnh Núi Lửa
            Def.metric("BADGE_GEO_MINERAL_TREASURE", Metric.MINERALS, 1),     // Kho Báu Khoáng Sản
            Def.wonders("BADGE_GEO_TIME", 1, "GRAND_CANYON"),                  // Dấu Vết Thời Gian (rock layers record time)
            Def.metric("BADGE_GEO_SEDIMENT", Metric.LAYERS, null),            // Các Lớp Đá Trầm Tích
            Def.wonders("BADGE_GEO_EROSION", 2, "GRAND_CANYON", "SON_DOONG", "ULURU", "HA_LONG_BAY"), // Phong Hóa & Xói Mòn
            Def.metric("BADGE_GEO_MAPS", Metric.STAMPS, 10),                  // Địa Chất Và Bản Đồ
            Def.metric("BADGE_GEO_MINERAL_COLLECTOR", Metric.MINERALS, null), // Nhà Sưu Tầm Khoáng Vật
            Def.wonders("BADGE_GEO_TECTONICS", 2, "EVEREST", "DEAD_SEA", "MOUNT_FUJI", "KILIMANJARO"), // Kiến Tạo Mảng
            Def.wonders("BADGE_GEO_MOUNTAINS", 2, "EVEREST", "MATTERHORN", "KILIMANJARO"), // Dãy Núi Hùng Vĩ
            Def.wonders("BADGE_GEO_COAST", 2, "HA_LONG_BAY", "GREAT_BARRIER_REEF", "GALAPAGOS"), // Địa Chất Vùng Biển
            Def.metric("BADGE_GEO_CRYSTAL", Metric.DISCOVERIES, 25),          // Tinh Thể Rực Rỡ
            Def.metric("BADGE_GEO_TERRAIN", Metric.PROVINCES, 10),            // Khám Phá Địa Hình
            Def.metric("BADGE_GEO_FOSSIL", Metric.DISCOVERIES, 100),          // Cổ Sinh Vật Hóa Thạch
            Def.metric("BADGE_GEO_PLANET", Metric.WONDERS, 10)                // Địa Chất Hành Tinh
    );

    private final AdvancementService advancementService;
    private final WonderRepository wonderRepository;

    @Transactional(readOnly = true)
    public List<Progress> geology(UUID userId) {
        Map<Metric, Integer> values = advancementService.currentMetrics(userId);
        Set<String> found = wonderRepository.findFinds(userId).stream()
                .map(row -> String.valueOf(row[0])).collect(Collectors.toSet());
        return GEOLOGY.stream().map(d -> {
            int target;
            int value;
            if (d.metric() != null) {
                target = d.target() != null ? d.target() : advancementService.totalFor(d.metric());
                value = values.getOrDefault(d.metric(), 0);
            } else {
                target = d.wonderTarget();
                value = (int) d.wonders().stream().filter(found::contains).count();
            }
            return new Progress(d.code(), Math.min(value, target), target, value >= target);
        }).toList();
    }

    public boolean isGeology(String code) {
        return code != null && code.startsWith(PREFIX);
    }

    @Transactional(readOnly = true)
    public boolean isUnlocked(UUID userId, String code) {
        return geology(userId).stream().anyMatch(p -> p.code().equals(code) && p.unlocked());
    }
}
