package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.repository.UserCoinLedgerRepository;
import com.pawspath.features.user.repository.UserWalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Paw Coins: earned only through server-checked rewards, never bought with real money.
 * Every movement is written to the ledger; (player, reason, ref) is unique, so a reward pays once
 * even if the same claim is replayed. Spending can never take the balance below zero.
 */
@Service
@RequiredArgsConstructor
public class CoinService {

    /** Starting coins so the shop is usable from day one (granted once, with the wallet). */
    public static final int WELCOME_COINS = 100;
    /** Coins per XP for rewards: 1 coin per 5 XP, at least 1. */
    static final int XP_PER_COIN = 5;

    public static final String REASON_WELCOME = "WELCOME";
    public static final String REASON_LOGIN = "DAILY_LOGIN";
    public static final String REASON_QUEST = "DAILY_QUEST";
    public static final String REASON_STAMP = "STAMP";
    public static final String REASON_WONDER = "WONDER";
    public static final String REASON_DISCOVERY = "DISCOVERY";
    public static final String REASON_MASTERY = "MASTERY";
    public static final String REASON_ADVANCEMENT = "ADVANCEMENT";
    public static final String REASON_REVIEW = "REVIEW_TRIP";
    public static final String REASON_QUIZ = "QUIZ";
    public static final String REASON_MAI_QUIZ = "MAI_QUIZ";
    public static final String REASON_STICKER = "STICKER";
    public static final String REASON_SHOP = "SHOP";
    public static final String REASON_EVENT = "EVENT";
    public static final String REASON_LESSON = "LESSON";

    private final UserWalletRepository walletRepository;
    private final UserCoinLedgerRepository ledgerRepository;

    public static int coinsForXp(int xp) {
        return Math.max(1, Math.round(xp / (float) XP_PER_COIN));
    }

    /** Current balance (creates the wallet, with the welcome coins, on first use). */
    @Transactional
    public int balance(UUID userId) {
        ensureWallet(userId);
        Integer b = walletRepository.findBalance(userId);
        return b == null ? 0 : b;
    }

    /** Grants a reward worth {@code xp} once per (reason, ref). Returns the coins granted (0 if already paid). */
    @Transactional
    public int earnForXp(UUID userId, String reason, String ref, int xp) {
        return earn(userId, reason, ref, coinsForXp(xp));
    }

    /** Grants {@code amount} coins once per (reason, ref). Returns the coins granted (0 if already paid). */
    @Transactional
    public int earn(UUID userId, String reason, String ref, int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        ensureWallet(userId);
        String key = ref.length() > 120 ? ref.substring(0, 120) : ref;
        if (ledgerRepository.insertIfAbsent(userId, amount, reason, key) == 0) return 0;
        walletRepository.addBalance(userId, amount);
        return amount;
    }

    /** Spends coins or throws "not enough" without changing anything. Returns the new balance. */
    @Transactional
    public int spend(UUID userId, int amount, String ref) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        ensureWallet(userId);
        if (walletRepository.addBalance(userId, -amount) == 0) {
            throw AppException.badRequest("Not enough Paw Coins");
        }
        // Spends are always distinct movements: a random suffix keeps the ledger key unique.
        ledgerRepository.insertIfAbsent(userId, -amount, REASON_SHOP, ref + "#" + UUID.randomUUID());
        return balance(userId);
    }

    private void ensureWallet(UUID userId) {
        if (walletRepository.insertIfAbsent(userId) == 1
                && ledgerRepository.insertIfAbsent(userId, WELCOME_COINS, REASON_WELCOME, "welcome") == 1) {
            walletRepository.addBalance(userId, WELCOME_COINS);
        }
    }
}
