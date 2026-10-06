package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.school.session.service.ClassActivityLogger;
import com.pawspath.features.user.dto.PassportDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserLandmarkStamp;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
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
class PassportServiceTest {

    @Mock private UserLandmarkStampRepository stampRepository;
    @Mock private LandmarkRepository landmarkRepository;
    @Mock private UserProgressService userProgressService;

    @Mock private CoinService coinService;
    @Mock private ClassActivityLogger classActivityLogger;

    @InjectMocks
    private PassportService passportService;

    private UUID userId;
    private UUID landmarkId;
    private final Instant firstVisit = Instant.parse("2026-10-01T03:00:00Z");
    private final ProgressResponseDTO progress = new ProgressResponseDTO(2, 130, 100, 250);

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        landmarkId = UUID.randomUUID();
    }

    private void givenLandmarkAndStoredStamp() {
        Landmark landmark = new Landmark();
        ReflectionTestUtils.setField(landmark, "id", landmarkId);
        ReflectionTestUtils.setField(landmark, "countryIso2", "VN");
        when(landmarkRepository.findById(landmarkId)).thenReturn(Optional.of(landmark));

        UserLandmarkStamp row = new UserLandmarkStamp();
        ReflectionTestUtils.setField(row, "stampedAt", firstVisit);
        when(stampRepository.findByUserIdAndLandmarkId(userId, landmarkId)).thenReturn(Optional.of(row));
    }

    @Test
    void firstVisitStampsAndGrantsXp() {
        givenLandmarkAndStoredStamp();
        when(stampRepository.insertIfAbsent(userId, landmarkId)).thenReturn(1);
        when(userProgressService.addXp(userId, PassportService.STAMP_XP)).thenReturn(progress);
        when(stampRepository.countByUserId(userId)).thenReturn(4L);

        PassportDtos.StampResult result = passportService.stamp(userId, landmarkId);

        assertThat(result.newStamp()).isTrue();
        assertThat(result.xpAwarded()).isEqualTo(PassportService.STAMP_XP);
        assertThat(result.stamp().countryIso2()).isEqualTo("VN");
        assertThat(result.stampCount()).isEqualTo(4L);
        assertThat(result.progress()).isEqualTo(progress);
        verify(coinService).earnForXp(userId, CoinService.REASON_STAMP, landmarkId.toString(), PassportService.STAMP_XP);
        verify(classActivityLogger).logIfInLiveSession(userId, ClassActivityLogger.LANDMARK_VISIT, landmarkId.toString());
    }

    @Test
    void repeatVisitIsIdempotentAndGrantsNoXp() {
        givenLandmarkAndStoredStamp();
        when(stampRepository.insertIfAbsent(userId, landmarkId)).thenReturn(0);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
        when(stampRepository.countByUserId(userId)).thenReturn(4L);

        PassportDtos.StampResult result = passportService.stamp(userId, landmarkId);

        assertThat(result.newStamp()).isFalse();
        assertThat(result.xpAwarded()).isZero();
        assertThat(result.stamp().stampedAt()).isEqualTo(firstVisit);
        verify(userProgressService, never()).addXp(any(), anyInt());
        verify(coinService, never()).earnForXp(any(), any(), any(), anyInt());
    }

    @Test
    void unknownLandmarkIsNotFoundAndNothingIsStored() {
        when(landmarkRepository.findById(landmarkId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> passportService.stamp(userId, landmarkId)).isInstanceOf(AppException.class);
        verify(stampRepository, never()).insertIfAbsent(any(), any());
    }
}
