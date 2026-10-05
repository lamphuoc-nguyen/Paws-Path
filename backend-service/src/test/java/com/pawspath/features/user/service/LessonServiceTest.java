package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.LessonRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class LessonServiceTest {

    @Mock private LessonRepository lessonRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;

    @InjectMocks
    private LessonService service;

    private UUID userId;
    private final ProgressResponseDTO progress = new ProgressResponseDTO(2, 160, 100, 250);

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        when(userProgressService.getProgress(userId)).thenReturn(progress);
        when(userProgressService.addXp(any(), anyInt())).thenReturn(progress);
        when(coinService.earnForXp(any(), anyString(), anyString(), anyInt())).thenReturn(8);
        when(lessonRepository.findByUserId(userId)).thenReturn(List.of());
    }

    @Test
    void firstFinishPaysXpAndCoinsOnce() {
        when(lessonRepository.complete(userId, "rock-cycle", 4, 5)).thenReturn(1);

        LessonService.CompleteResult result = service.complete(userId, "rock-cycle", 4, 5);

        assertThat(result.firstTime()).isTrue();
        assertThat(result.xpAwarded()).isEqualTo(40);
        assertThat(result.coinsAwarded()).isEqualTo(8);
        verify(userProgressService).addXp(userId, 40);
        verify(coinService).earnForXp(userId, CoinService.REASON_LESSON, "rock-cycle", 40);
    }

    @Test
    void repeatKeepsScoreButPaysNothing() {
        when(lessonRepository.complete(userId, "rock-cycle", 5, 5)).thenReturn(0);

        LessonService.CompleteResult result = service.complete(userId, "rock-cycle", 5, 5);

        assertThat(result.firstTime()).isFalse();
        assertThat(result.xpAwarded()).isZero();
        assertThat(result.coinsAwarded()).isZero();
        verify(userProgressService, never()).addXp(any(), anyInt());
        verify(coinService, never()).earnForXp(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void unknownLessonIsRejected() {
        assertThatThrownBy(() -> service.complete(userId, "dragons", 1, 1)).isInstanceOf(AppException.class);
        verify(lessonRepository, never()).complete(any(), anyString(), anyInt(), anyInt());
    }

    @Test
    void scoreMustFitTheQuestions() {
        assertThatThrownBy(() -> service.complete(userId, "rock-cycle", 6, 5)).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.complete(userId, "rock-cycle", 0, 0)).isInstanceOf(AppException.class);
    }

    @Test
    void listShowsEveryLessonWithItsProgress() {
        when(lessonRepository.findByUserId(userId)).thenReturn(List.of(new LessonRepository.Row("earth-layers", 3, 5)));

        List<LessonService.Lesson> lessons = service.list(userId);

        assertThat(lessons).hasSize(LessonService.count());
        assertThat(lessons).filteredOn(LessonService.Lesson::completed)
                .singleElement()
                .satisfies(l -> {
                    assertThat(l.code()).isEqualTo("earth-layers");
                    assertThat(l.bestScore()).isEqualTo(3);
                });
    }
}
