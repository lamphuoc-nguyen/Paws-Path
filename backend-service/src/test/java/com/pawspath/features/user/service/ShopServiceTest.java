package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.entity.UserDailyLogin;
import com.pawspath.features.user.entity.UserShopItem;
import com.pawspath.features.user.repository.UserCoinLedgerRepository;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserShopItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.lang.reflect.Field;
import java.util.List;
import java.util.Optional;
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
class ShopServiceTest {

    @Mock private CoinService coinService;
    @Mock private BadgeService badgeService;
    @Mock private UserShopItemRepository itemRepository;
    @Mock private UserCoinLedgerRepository ledgerRepository;
    @Mock private UserDailyLoginRepository loginRepository;

    @InjectMocks
    private ShopService service;

    private final UUID userId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        when(coinService.balance(userId)).thenReturn(500);
        when(itemRepository.findByUserId(userId)).thenReturn(List.of());
        when(ledgerRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of());
        when(loginRepository.findById(userId)).thenReturn(Optional.empty());
        when(itemRepository.findById(any())).thenReturn(Optional.empty());
        when(badgeService.geology(userId)).thenReturn(List.of());
        when(badgeService.isGeology(any())).thenAnswer(inv -> {
            String code = inv.getArgument(0);
            return code != null && code.startsWith("BADGE_GEO_");
        });
    }

    @Test
    void buyingAFrameSpendsCoinsAndWearsIt() {
        service.buy(userId, "FRAME_GOLD");

        verify(coinService).spend(userId, 100, "FRAME_GOLD");
        verify(itemRepository).addQuantity(userId, "FRAME_GOLD", 1);
        verify(itemRepository).equipOnly(userId, "FRAME_", "FRAME_GOLD");
    }

    @Test
    void aFrameCanOnlyBeBoughtOnce() throws Exception {
        when(itemRepository.findById(any())).thenReturn(Optional.of(owned("FRAME_GOLD", 1)));

        assertThatThrownBy(() -> service.buy(userId, "FRAME_GOLD")).isInstanceOf(AppException.class);
        verify(coinService, never()).spend(any(), anyInt(), anyString());
    }

    @Test
    void notEnoughCoinsMeansNothingIsAdded() {
        when(coinService.spend(userId, 300, "FRAME_RAINBOW")).thenThrow(AppException.badRequest("Not enough Paw Coins"));

        assertThatThrownBy(() -> service.buy(userId, "FRAME_RAINBOW")).isInstanceOf(AppException.class);
        verify(itemRepository, never()).addQuantity(any(), any(), anyInt());
    }

    @Test
    void hintsAreCappedAtFive() throws Exception {
        when(itemRepository.findById(any())).thenReturn(Optional.of(owned(ShopService.SPARKLE_HINT, 5)));

        assertThatThrownBy(() -> service.buy(userId, ShopService.SPARKLE_HINT)).isInstanceOf(AppException.class);
        verify(coinService, never()).spend(any(), anyInt(), anyString());
    }

    @Test
    void aShieldGoesOnTheStreakUntilShieldsAreFull() {
        UserDailyLogin login = new UserDailyLogin();
        login.setShields(1);
        when(loginRepository.findForUpdate(userId)).thenReturn(Optional.of(login));

        service.buy(userId, ShopService.STREAK_SHIELD);
        assertThat(login.getShields()).isEqualTo(2);
        verify(coinService).spend(userId, 60, ShopService.STREAK_SHIELD);

        assertThatThrownBy(() -> service.buy(userId, ShopService.STREAK_SHIELD)).isInstanceOf(AppException.class);
        assertThat(login.getShields()).isEqualTo(DailyRewardService.MAX_SHIELDS);
    }

    @Test
    void unknownItemsAndUnownedFramesAreRejected() {
        assertThatThrownBy(() -> service.buy(userId, "FREE_XP")).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.equip(userId, "FRAME", "FRAME_FLAME")).isInstanceOf(AppException.class);
        verify(itemRepository, never()).equipOnly(any(), any(), any());
    }

    @Test
    void usingAHintNeedsOneLeft() {
        when(itemRepository.useOne(userId, ShopService.SPARKLE_HINT)).thenReturn(0);

        assertThatThrownBy(() -> service.use(userId, ShopService.SPARKLE_HINT)).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.use(userId, "FRAME_GOLD")).isInstanceOf(AppException.class);
    }

    @Test
    void buyingABackgroundOrFunBadgeWearsItInItsOwnSlot() {
        service.buy(userId, "BG_AURORA");
        verify(itemRepository).equipOnly(userId, "BG_", "BG_AURORA");

        service.buy(userId, "BADGE_FUN_RACER");
        verify(coinService).spend(userId, 250, "BADGE_FUN_RACER");
        verify(itemRepository).equipOnly(userId, "BADGE_", "BADGE_FUN_RACER");
    }

    @Test
    void geologyBadgesAreEarnedNotSold() {
        assertThatThrownBy(() -> service.buy(userId, "BADGE_GEO_VOLCANO")).isInstanceOf(AppException.class);
        verify(coinService, never()).spend(any(), anyInt(), anyString());
    }

    @Test
    void anEarnedGeologyBadgeCanBeWornButALockedOneCannot() {
        when(badgeService.isUnlocked(userId, "BADGE_GEO_EXPLORER")).thenReturn(true);
        when(badgeService.isUnlocked(userId, "BADGE_GEO_FOSSIL")).thenReturn(false);

        service.equip(userId, "BADGE", "BADGE_GEO_EXPLORER");
        verify(itemRepository).addQuantity(userId, "BADGE_GEO_EXPLORER", 1);
        verify(itemRepository).equipOnly(userId, "BADGE_", "BADGE_GEO_EXPLORER");

        assertThatThrownBy(() -> service.equip(userId, "BADGE", "BADGE_GEO_FOSSIL")).isInstanceOf(AppException.class);
    }

    @Test
    void itemsOnlyFitTheirOwnSlotAndCanBeTakenOff() {
        assertThatThrownBy(() -> service.equip(userId, "FRAME", "BG_AURORA")).isInstanceOf(AppException.class);
        assertThatThrownBy(() -> service.equip(userId, "HELPER", ShopService.SPARKLE_HINT)).isInstanceOf(AppException.class);

        service.equip(userId, "BACKGROUND", null);
        verify(itemRepository).equipOnly(userId, "BG_", "");
    }

    @Test
    void eventPrizesAreNotSoldAndOnlyShowOnceOwned() throws Exception {
        assertThatThrownBy(() -> service.buy(userId, ShopService.FRAME_GRAND_OPENING)).isInstanceOf(AppException.class);
        verify(coinService, never()).spend(any(), anyInt(), anyString());
        assertThat(service.getState(userId).items()).extracting(i -> i.code()).doesNotContain(ShopService.FRAME_GRAND_OPENING);
        assertThat(service.nextGiftFrame(userId)).isNotEqualTo(ShopService.FRAME_GRAND_OPENING);

        UserShopItem prize = owned(ShopService.FRAME_GRAND_OPENING, 1);
        when(itemRepository.findByUserId(userId)).thenReturn(List.of(prize));
        assertThat(service.getState(userId).items()).extracting(i -> i.code()).contains(ShopService.FRAME_GRAND_OPENING);
    }

    @Test
    void anEventPrizeCanBeGrantedAndIsWornRightAway() {
        assertThat(service.grantItem(userId, ShopService.FRAME_GRAND_OPENING)).isTrue();

        verify(itemRepository).addQuantity(userId, ShopService.FRAME_GRAND_OPENING, 1);
        verify(itemRepository).equipOnly(userId, "FRAME_", ShopService.FRAME_GRAND_OPENING);
    }

    private UserShopItem owned(String code, int quantity) throws Exception {
        UserShopItem item = new UserShopItem();
        set(item, "userId", userId);
        set(item, "itemCode", code);
        set(item, "quantity", quantity);
        return item;
    }

    private static void set(Object target, String field, Object value) throws Exception {
        Field f = target.getClass().getDeclaredField(field);
        f.setAccessible(true);
        f.set(target, value);
    }
}
