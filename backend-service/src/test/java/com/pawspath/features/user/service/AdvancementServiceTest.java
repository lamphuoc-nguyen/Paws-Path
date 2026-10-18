package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.ProvinceRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.AdvancementDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.UserAdvancementClaimRepository;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import com.pawspath.features.user.repository.UserMasteryClaimRepository;
import com.pawspath.features.user.repository.LessonRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdvancementServiceTest {

    @Mock private UserLandmarkStampRepository stampRepository;
    @Mock private UserDiscoveryRepository discoveryRepository;
    @Mock private UserDailyLoginRepository loginRepository;
    @Mock private UserMasteryClaimRepository medalRepository;
    @Mock private LessonRepository lessonRepository;
    @Mock private UserAdvancementClaimRepository claimRepository;
    @Mock private LandmarkRepository landmarkRepository;
    @Mock private WonderRepository wonderRepository;
    @Mock private ProvinceRepository provinceRepository;
    @Mock private DiscoveryBookService discoveryBookService;
    @Mock private UserProgressService userProgressService;

    @Mock private CoinService coinService;

    @InjectMocks
    private AdvancementService service;

    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        ProgressResponseDTO progress = new ProgressResponseDTO(2, 120, 100, 250);
        when(userProgressService.getProgress(userId)).thenReturn(progress);
        when(userProgressService.addXp(any(), anyInt())).thenReturn(progress);
        when(stampRepository.countByUserId(userId)).thenReturn(3L);
        when(discoveryRepository.countDistinctProvincesForUser(userId)).thenReturn(0L);
        when(discoveryRepository.countAllForUser(userId)).thenReturn(0L);
        when(discoveryBookService.discoveredCountByType(userId)).thenReturn(Map.of("FLORA", 2));
        when(discoveryBookService.catalogCountByType()).thenReturn(Map.of("FLORA", 21, "FAUNA", 8, "MINERAL", 8));
        when(discoveryBookService.discoveredLayerCount(userId)).thenReturn(0);
        when(loginRepository.findById(userId)).thenReturn(Optional.empty());
        when(medalRepository.countByUserId(userId)).thenReturn(0L);
        when(landmarkRepository.count()).thenReturn(195L);
        when(provinceRepository.count()).thenReturn(34L);
        when(wonderRepository.count()).thenReturn(25L);
        when(wonderRepository.countFinds(userId)).thenReturn(0L);
        when(claimRepository.findCodesByUserId(userId)).thenReturn(List.of());
    }

    @Test
    void treeDefinitionsAreConsistent() {
        Set<String> seen = new HashSet<>();
        for (AdvancementService.Def d : AdvancementService.DEFS) {
            assertThat(seen.add(d.code())).as("unique code %s", d.code()).isTrue();
            assertThat(AdvancementService.TABS).contains(d.tab());
            assertThat(d.code().length()).isLessThanOrEqualTo(40); // column size
            if (d.parent() != null) {
                AdvancementService.Def parent = AdvancementService.BY_CODE.get(d.parent());
                assertThat(parent).as("parent of %s", d.code()).isNotNull();
                assertThat(seen).as("parent of %s listed first", d.code()).contains(d.parent());
                assertThat(parent.tab()).isEqualTo(d.tab());
            }
        }
        for (String tab : AdvancementService.TABS) {
            assertThat(AdvancementService.DEFS.stream().filter(d -> d.tab().equals(tab) && d.parent() == null)).hasSize(1);
        }
    }

    @Test
    void stateResolvesAllTargetsAndUnlocksChildrenOfReachedNodes() {
        AdvancementDtos.State state = service.getState(userId);
        Map<String, AdvancementDtos.Advancement> byCode = new java.util.HashMap<>();
        state.advancements().forEach(a -> byCode.put(a.code(), a));

        assertThat(byCode.get("EXP_STAMPS_ALL").target()).isEqualTo(195);
        assertThat(byCode.get("NAT_FLORA_ALL").target()).isEqualTo(21);
        assertThat(byCode.get("EXP_WONDERS_ALL").target()).isEqualTo(25);
        assertThat(byCode.get("EXP_WONDER_1").unlocked()).isTrue();
        assertThat(byCode.get("EXP_FIRST_STAMP").reached()).isTrue();
        assertThat(byCode.get("EXP_STAMPS_10").unlocked()).isTrue();   // parent reached
        assertThat(byCode.get("EXP_STAMPS_10").value()).isEqualTo(3);
        assertThat(byCode.get("EXP_STAMPS_50").unlocked()).isFalse();  // parent (10) not reached
        assertThat(byCode.get("NAT_FIRST").reached()).isTrue();         // 2 plants
    }

    @Test
    void countryGoalsCountVietnamAndEuropeSeparately() {
        when(provinceRepository.count()).thenReturn(499L);
        when(provinceRepository.countInCountry("viet-nam")).thenReturn(34L);
        when(provinceRepository.countExplorableCountries()).thenReturn(23L);
        when(provinceRepository.countExplorableCountriesIn("EU")).thenReturn(12L);
        when(provinceRepository.countExplorableCountriesIn("AS")).thenReturn(23L);
        when(discoveryRepository.countDistinctCountriesInContinentForUser(userId, "AS")).thenReturn(3L);
        when(discoveryRepository.countDistinctCountriesForUser(userId)).thenReturn(4L);
        when(discoveryRepository.countDistinctCountriesInContinentForUser(userId, "EU")).thenReturn(2L);

        Map<String, AdvancementDtos.Advancement> byCode = new java.util.HashMap<>();
        service.getState(userId).advancements().forEach(a -> byCode.put(a.code(), a));

        assertThat(byCode.get("EXP_PROVINCES_ALL").target()).isEqualTo(34);  // Vietnam only, not every region
        assertThat(byCode.get("EXP_COUNTRIES_ALL").target()).isEqualTo(23);
        assertThat(byCode.get("EXP_COUNTRIES_3").reached()).isTrue();
        assertThat(byCode.get("EXP_EUROPE_1").reached()).isTrue();
        assertThat(byCode.get("EXP_EUROPE_ALL").target()).isEqualTo(12);
        assertThat(byCode.get("EXP_EUROPE_ALL").value()).isEqualTo(2);
        assertThat(byCode.get("EXP_ASIA_ALL").target()).isEqualTo(23);
        assertThat(byCode.get("EXP_ASIA_ALL").value()).isEqualTo(3);
    }

    @Test
    void claimingAReachedAdvancementGrantsItsXpOnce() {
        when(claimRepository.insertIfAbsent(userId, "EXP_FIRST_STAMP")).thenReturn(1);

        AdvancementDtos.ClaimResult result = service.claim(userId, "EXP_FIRST_STAMP");

        assertThat(result.xpAwarded()).isEqualTo(20);
        verify(userProgressService).addXp(userId, 20);
    }

    @Test
    void repeatClaimIsAConflictWithoutXp() {
        when(claimRepository.insertIfAbsent(userId, "EXP_FIRST_STAMP")).thenReturn(0);

        assertThatThrownBy(() -> service.claim(userId, "EXP_FIRST_STAMP")).isInstanceOf(AppException.class);
        verify(userProgressService, never()).addXp(any(), anyInt());
    }

    @Test
    void unreachedOrUnknownAdvancementCannotBeClaimed() {
        assertThatThrownBy(() -> service.claim(userId, "EXP_STAMPS_10")).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.claim(userId, "NOPE")).isInstanceOf(AppException.class);
        verify(claimRepository, never()).insertIfAbsent(any(), anyString());
    }
}
