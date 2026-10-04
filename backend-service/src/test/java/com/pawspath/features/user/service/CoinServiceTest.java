package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.repository.UserCoinLedgerRepository;
import com.pawspath.features.user.repository.UserWalletRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CoinServiceTest {

    @Mock private UserWalletRepository walletRepository;
    @Mock private UserCoinLedgerRepository ledgerRepository;

    @InjectMocks
    private CoinService service;

    private final UUID userId = UUID.randomUUID();

    @Test
    void coinsAreOneFifthOfTheXpAndAtLeastOne() {
        assertThat(CoinService.coinsForXp(30)).isEqualTo(6);
        assertThat(CoinService.coinsForXp(150)).isEqualTo(30);
        assertThat(CoinService.coinsForXp(2)).isEqualTo(1);
    }

    @Test
    void newWalletStartsWithTheWelcomeCoinsOnce() {
        when(walletRepository.insertIfAbsent(userId)).thenReturn(1);
        when(ledgerRepository.insertIfAbsent(userId, CoinService.WELCOME_COINS, CoinService.REASON_WELCOME, "welcome")).thenReturn(1);
        when(walletRepository.findBalance(userId)).thenReturn(CoinService.WELCOME_COINS);

        assertThat(service.balance(userId)).isEqualTo(CoinService.WELCOME_COINS);
        verify(walletRepository).addBalance(userId, CoinService.WELCOME_COINS);
    }

    @Test
    void aRewardPaysOnlyTheFirstTime() {
        when(walletRepository.insertIfAbsent(userId)).thenReturn(0);
        when(ledgerRepository.insertIfAbsent(userId, 6, CoinService.REASON_STAMP, "lm-1")).thenReturn(1).thenReturn(0);

        assertThat(service.earnForXp(userId, CoinService.REASON_STAMP, "lm-1", 30)).isEqualTo(6);
        assertThat(service.earnForXp(userId, CoinService.REASON_STAMP, "lm-1", 30)).isZero();
        verify(walletRepository).addBalance(userId, 6); // paid once
    }

    @Test
    void spendingMoreThanTheBalanceChangesNothing() {
        when(walletRepository.insertIfAbsent(userId)).thenReturn(0);
        when(walletRepository.addBalance(userId, -300)).thenReturn(0); // would go below zero

        assertThatThrownBy(() -> service.spend(userId, 300, "FRAME_RAINBOW"))
                .isInstanceOf(AppException.class)
                .hasMessageContaining("Not enough");
        verify(ledgerRepository, never()).insertIfAbsent(eq(userId), anyInt(), eq(CoinService.REASON_SHOP), anyString());
    }

    @Test
    void spendingRecordsANegativeLedgerEntry() {
        when(walletRepository.insertIfAbsent(userId)).thenReturn(0);
        when(walletRepository.addBalance(userId, -40)).thenReturn(1);
        when(walletRepository.findBalance(userId)).thenReturn(60);

        assertThat(service.spend(userId, 40, "SPARKLE_HINT")).isEqualTo(60);
        verify(ledgerRepository).insertIfAbsent(eq(userId), eq(-40), eq(CoinService.REASON_SHOP), any());
    }
}
