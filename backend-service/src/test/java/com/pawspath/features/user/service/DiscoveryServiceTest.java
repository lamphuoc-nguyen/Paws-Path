package com.pawspath.features.user.service;

import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.earth.entity.Province;
import com.pawspath.features.earth.repository.ProvinceRepository;
import com.pawspath.features.school.session.service.ClassActivityLogger;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.exception.AlreadyDiscoveredException;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DiscoveryServiceTest {

    @Mock private UserDiscoveryRepository userDiscoveryRepository;
    @Mock private UserProgressService userProgressService;
    @Mock private CoinService coinService;
    @Mock private UserRepository userRepository;
    @Mock private ProvinceRepository provinceRepository;
    @Mock private ClassActivityLogger classActivityLogger;

    @InjectMocks
    private DiscoveryService discoveryService;

    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
    }

    @Test
    void newDiscovery_isSavedThenLoggedForTheClass() {
        ProgressResponseDTO progress = mock(ProgressResponseDTO.class);
        when(provinceRepository.findBySlug("ha-noi")).thenReturn(Optional.of(new Province()));
        when(userRepository.findById(userId)).thenReturn(Optional.of(new User()));
        when(userProgressService.addXp(userId, 50)).thenReturn(progress);

        assertThat(discoveryService.recordDiscovery(userId, "ha-noi", "volcano")).isSameAs(progress);

        InOrder order = inOrder(userDiscoveryRepository, classActivityLogger);
        order.verify(userDiscoveryRepository).save(any());
        order.verify(classActivityLogger).logIfInLiveSession(userId, ClassActivityLogger.DISCOVERY, "ha-noi:volcano");
    }

    @Test
    void repeatDiscovery_isNotLogged() {
        when(provinceRepository.findBySlug("ha-noi")).thenReturn(Optional.of(new Province()));
        when(userDiscoveryRepository.existsByUserIdAndProvinceIdAndInteractableId(userId, "ha-noi", "volcano")).thenReturn(true);

        assertThatThrownBy(() -> discoveryService.recordDiscovery(userId, "ha-noi", "volcano"))
                .isInstanceOf(AlreadyDiscoveredException.class);

        verify(classActivityLogger, never()).logIfInLiveSession(any(), anyString(), anyString());
    }
}
