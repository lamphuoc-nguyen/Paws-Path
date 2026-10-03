package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.core.namedparam.SqlParameterSource;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PlayLimitServiceTest {

    @Mock private NamedParameterJdbcTemplate jdbc;
    @Mock private ParentStudentLinkRepository linkRepository;

    @InjectMocks
    private PlayLimitService service;

    private final UUID parentId = UUID.randomUUID();
    private final UUID childId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")).thenReturn(true);
        when(jdbc.queryForList(anyString(), anyMap(), eq(Integer.class))).thenReturn(List.of(45));
    }

    @Test
    void playerSeesTheirLimitAndBreakInterval() {
        PlayLimitService.PlayLimit limit = service.forPlayer(childId);

        assertThat(limit.dailyMinutes()).isEqualTo(45);
        assertThat(limit.breakEveryMinutes()).isEqualTo(PlayLimitService.BREAK_EVERY_MINUTES);
    }

    @Test
    void noRowMeansNoLimit() {
        when(jdbc.queryForList(anyString(), anyMap(), eq(Integer.class))).thenReturn(List.of());

        assertThat(service.forPlayer(childId).dailyMinutes()).isNull();
    }

    @Test
    void parentSetsAllowedMinutesOnly() {
        service.set(parentId, childId, 60);
        verify(jdbc).update(contains("INSERT INTO user_play_limits"), any(SqlParameterSource.class));

        assertThatThrownBy(() -> service.set(parentId, childId, 7)).isInstanceOf(AppException.class);
    }

    @Test
    void nullRemovesTheLimit() {
        service.set(parentId, childId, null);

        verify(jdbc).update(contains("DELETE FROM user_play_limits"), eq(Map.of("userId", childId)));
    }

    @Test
    void onlyALinkedParentCanSetIt() {
        UUID stranger = UUID.randomUUID();

        assertThatThrownBy(() -> service.set(stranger, childId, 60)).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.forParent(stranger, childId)).isInstanceOf(AppException.class);
        verify(jdbc, never()).update(anyString(), any(SqlParameterSource.class));
    }
}
