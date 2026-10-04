package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.WonderDtos;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class WonderServiceTest {

    @Mock private WonderRepository wonderRepository;
    @Mock private UserProgressService userProgressService;

    @Mock private CoinService coinService;

    @InjectMocks
    private WonderService service;

    private UUID userId;
    private final Instant foundAt = Instant.parse("2026-10-02T08:00:00Z");
    private final ProgressResponseDTO progress = new ProgressResponseDTO(3, 300, 250, 500);

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        Wonder wonder = new Wonder();
        ReflectionTestUtils.setField(wonder, "code", "HA_LONG_BAY");
        ReflectionTestUtils.setField(wonder, "kind", "NATURAL");
        ReflectionTestUtils.setField(wonder, "nameEn", "Hạ Long Bay");
        when(wonderRepository.findById("HA_LONG_BAY")).thenReturn(Optional.of(wonder));
        when(wonderRepository.findFinds(userId)).thenReturn(List.<Object[]>of(new Object[]{"HA_LONG_BAY", Timestamp.from(foundAt)}));
        when(wonderRepository.countFinds(userId)).thenReturn(1L);
        when(userProgressService.addXp(userId, WonderService.FIND_XP)).thenReturn(progress);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
    }

    @Test
    void firstDiscoveryGrantsXp() {
        when(wonderRepository.insertFind(userId, "HA_LONG_BAY")).thenReturn(1);

        WonderDtos.DiscoverResult result = service.discover(userId, "HA_LONG_BAY");

        assertThat(result.newFind()).isTrue();
        assertThat(result.xpAwarded()).isEqualTo(WonderService.FIND_XP);
        assertThat(result.wonder().foundAt()).isEqualTo(foundAt);
        assertThat(result.foundCount()).isEqualTo(1);
    }

    @Test
    void repeatDiscoveryIsIdempotentWithoutXp() {
        when(wonderRepository.insertFind(userId, "HA_LONG_BAY")).thenReturn(0);

        WonderDtos.DiscoverResult result = service.discover(userId, "HA_LONG_BAY");

        assertThat(result.newFind()).isFalse();
        assertThat(result.xpAwarded()).isZero();
        verify(userProgressService, never()).addXp(any(), anyInt());
    }

    @Test
    void unknownWonderIsNotFound() {
        when(wonderRepository.findById("NOPE")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.discover(userId, "NOPE")).isInstanceOf(AppException.class);
    }

    @Test
    void timestampsFromAnyDriverTypeConvert() {
        assertThat(WonderService.toInstant(foundAt)).isEqualTo(foundAt);
        assertThat(WonderService.toInstant(Timestamp.from(foundAt))).isEqualTo(foundAt);
        assertThat(WonderService.toInstant(OffsetDateTime.ofInstant(foundAt, ZoneOffset.ofHours(7)))).isEqualTo(foundAt);
    }
}
