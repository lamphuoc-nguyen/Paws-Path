package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.WonderDtos;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Hidden wonders: discovering one records it once and grants XP the first time. */
@Service
@RequiredArgsConstructor
public class WonderService {

    public static final int FIND_XP = 50;

    private final WonderRepository wonderRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;

    @Transactional(readOnly = true)
    public WonderDtos.Wonders list(UUID userId) {
        Map<String, Instant> finds = finds(userId);
        return new WonderDtos.Wonders(wonderRepository.findAll().stream()
                .sorted(Comparator.comparing(Wonder::getKind).reversed().thenComparing(Wonder::getNameEn))
                .map(w -> WonderDtos.Item.of(w, finds.get(w.getCode())))
                .toList());
    }

    @Transactional
    public WonderDtos.DiscoverResult discover(UUID userId, String code) {
        Wonder wonder = wonderRepository.findById(code).orElseThrow(() -> AppException.notFound("Unknown wonder: " + code));
        boolean isNew = wonderRepository.insertFind(userId, code) == 1;
        ProgressResponseDTO progress = isNew ? userProgressService.addXp(userId, FIND_XP) : userProgressService.getProgress(userId);
        if (isNew) coinService.earnForXp(userId, CoinService.REASON_WONDER, code, FIND_XP);
        Instant foundAt = finds(userId).get(code);
        return new WonderDtos.DiscoverResult(isNew, isNew ? FIND_XP : 0, WonderDtos.Item.of(wonder, foundAt),
                wonderRepository.countFinds(userId), progress);
    }

    private Map<String, Instant> finds(UUID userId) {
        return wonderRepository.findFinds(userId).stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> toInstant(row[1])));
    }

    static Instant toInstant(Object value) {
        if (value instanceof Instant i) return i;
        if (value instanceof java.time.OffsetDateTime o) return o.toInstant();
        if (value instanceof java.sql.Timestamp t) return t.toInstant();
        throw new IllegalStateException("Unexpected timestamp type: " + value);
    }
}
