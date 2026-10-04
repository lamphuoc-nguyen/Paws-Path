package com.pawspath.features.user.service;

import com.pawspath.features.user.dto.StickerDtos;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class StickerServiceTest {

    @Test
    void companionGrowsAtEachStickerMilestone() {
        assertThat(StickerService.companion(0)).isEqualTo(new StickerDtos.Companion(0, 0, 3));
        assertThat(StickerService.companion(2)).isEqualTo(new StickerDtos.Companion(0, 2, 3));
        assertThat(StickerService.companion(3)).isEqualTo(new StickerDtos.Companion(1, 3, 8));
        assertThat(StickerService.companion(14)).isEqualTo(new StickerDtos.Companion(2, 14, 15));
        assertThat(StickerService.companion(25)).isEqualTo(new StickerDtos.Companion(4, 25, null));
        assertThat(StickerService.companion(99).nextAt()).isNull();
    }

    @Test
    void everyCountryWithALandmarkHasAContinentPage() {
        assertThat(StickerService.CONTINENTS).containsEntry("VN", "ASIA").containsEntry("FR", "EUROPE")
                .containsEntry("BR", "SOUTH_AMERICA").containsEntry("MU", "AFRICA").containsEntry("FJ", "OCEANIA");
        assertThat(StickerService.PAGES).containsAll(StickerService.CONTINENTS.values());
    }
}
