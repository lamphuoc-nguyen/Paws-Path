package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.MasteryDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserMasteryClaim;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import com.pawspath.features.user.repository.UserMasteryClaimRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyShort;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MasteryServiceTest {

    @Mock private UserLandmarkStampRepository stampRepository;
    @Mock private UserDiscoveryRepository discoveryRepository;
    @Mock private UserDailyLoginRepository loginRepository;
    @Mock private UserMasteryClaimRepository claimRepository;
    @Mock private UserProgressService userProgressService;

    @Mock private CoinService coinService;

    @InjectMocks
    private MasteryService masteryService;

    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        when(stampRepository.countByUserId(userId)).thenReturn(6L);           // bronze (5) reached
        when(discoveryRepository.countDistinctProvincesForUser(userId)).thenReturn(1L);
        when(discoveryRepository.countAllForUser(userId)).thenReturn(0L);
        when(loginRepository.findById(userId)).thenReturn(Optional.empty());
        when(claimRepository.findByUserId(userId)).thenReturn(List.of());
        when(userProgressService.getProgress(userId)).thenReturn(new ProgressResponseDTO(1, 0, 0, 100));
    }

    @Test
    void stateReportsReachedAndClaimedTiers() {
        UserMasteryClaim claimed = new UserMasteryClaim();
        ReflectionTestUtils.setField(claimed, "track", MasteryService.EXPLORER);
        ReflectionTestUtils.setField(claimed, "tier", (short) 1);
        when(claimRepository.findByUserId(userId)).thenReturn(List.of(claimed));

        MasteryDtos.Track explorer = masteryService.getState(userId).tracks().get(0);

        assertThat(explorer.code()).isEqualTo(MasteryService.EXPLORER);
        assertThat(explorer.value()).isEqualTo(6);
        assertThat(explorer.tiers().get(0)).isEqualTo(new MasteryDtos.Tier(1, 5, 50, true, true));
        assertThat(explorer.tiers().get(1).reached()).isFalse();
    }

    @Test
    void claimingAReachedTierGrantsItsXpOnce() {
        when(claimRepository.insertIfAbsent(userId, MasteryService.EXPLORER, (short) 1)).thenReturn(1);

        MasteryDtos.ClaimResult result = masteryService.claim(userId, MasteryService.EXPLORER, 1);

        assertThat(result.xpAwarded()).isEqualTo(50);
        verify(userProgressService).addXp(userId, 50);
    }

    @Test
    void claimingAnAlreadyClaimedTierIsAConflictWithoutXp() {
        when(claimRepository.insertIfAbsent(userId, MasteryService.EXPLORER, (short) 1)).thenReturn(0);

        assertThatThrownBy(() -> masteryService.claim(userId, MasteryService.EXPLORER, 1)).isInstanceOf(AppException.class);
        verify(userProgressService, never()).addXp(any(), anyInt());
    }

    @Test
    void unreachedTierCannotBeClaimed() {
        assertThatThrownBy(() -> masteryService.claim(userId, MasteryService.EXPLORER, 2)).isInstanceOf(AppException.class);
        verify(claimRepository, never()).insertIfAbsent(any(), anyString(), anyShort());
    }

    @Test
    void unknownTrackOrTierIsRejected() {
        assertThatThrownBy(() -> masteryService.claim(userId, "NOPE", 1)).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> masteryService.claim(userId, MasteryService.EXPLORER, 4)).isInstanceOf(AppException.class);
    }
}
