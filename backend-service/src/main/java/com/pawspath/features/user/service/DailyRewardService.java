package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.DailyStateDTO;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.entity.UserDailyLogin;
import com.pawspath.features.user.entity.UserDailyQuest;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserDailyQuestRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Daily login streak (7-day reward cycle) and daily quests.
 * All dates use the product's home time zone so "daily" means the same day for every client.
 */
@Service
@RequiredArgsConstructor
public class DailyRewardService {

    public static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    /** XP for every login claim: small on purpose, so learning (not just showing up) earns the XP. */
    public static final int LOGIN_XP = 10;

    public static final String GIFT_COINS = "COINS";
    public static final String GIFT_ITEM = "ITEM";
    public static final String GIFT_CHEST = "CHEST";
    /** Coins in the day-7 chest once the player owns every avatar frame. */
    static final int CHEST_COINS = 100;

    /** What day 1..7 of the login cycle gives: things a kid can see and use, never random. */
    record LoginGift(String kind, String code, int amount) {}

    static final List<LoginGift> LOGIN_REWARDS = List.of(
            new LoginGift(GIFT_COINS, null, 20),
            new LoginGift(GIFT_COINS, null, 25),
            new LoginGift(GIFT_ITEM, ShopService.SPARKLE_HINT, 1),
            new LoginGift(GIFT_COINS, null, 35),
            new LoginGift(GIFT_ITEM, ShopService.STREAK_SHIELD, 1),
            new LoginGift(GIFT_COINS, null, 50),
            new LoginGift(GIFT_CHEST, null, CHEST_COINS)
    );

    /** Streak shields a player can hold; the daily bonus chest grants one. */
    public static final int MAX_SHIELDS = 2;

    /** Streak after claiming today, and how many shields that consumed. */
    record StreakStep(int streak, int shieldsUsed) {}

    /**
     * Forgiving streak rule: consecutive days continue the streak; a gap of N missed days continues
     * it too when the player holds at least N shields (they are consumed); otherwise it restarts at 1.
     */
    static StreakStep nextStreak(LocalDate lastClaim, LocalDate today, int streak, int shields) {
        if (lastClaim == null || streak <= 0) return new StreakStep(1, 0);
        int missed = missedDays(lastClaim, today);
        if (missed == 0) return new StreakStep(streak + 1, 0);
        if (missed <= shields) return new StreakStep(streak + 1, missed);
        return new StreakStep(1, 0);
    }

    /** Whole days skipped between the last claim and today (0 when the last claim was yesterday). */
    static int missedDays(LocalDate lastClaim, LocalDate today) {
        return (int) Math.max(0, java.time.temporal.ChronoUnit.DAYS.between(lastClaim, today) - 1);
    }

    public static final String QUEST_LOGIN = "LOGIN";
    public static final String QUEST_DISCOVER = "DISCOVER";
    public static final String QUEST_PROVINCES = "PROVINCES";
    public static final String QUEST_BONUS = "BONUS";

    private record QuestDef(String code, int target, int rewardXp) {}

    private static final List<QuestDef> QUESTS = List.of(
            new QuestDef(QUEST_LOGIN, 1, 25),
            new QuestDef(QUEST_DISCOVER, 3, 60),
            new QuestDef(QUEST_PROVINCES, 2, 80)
    );
    private static final QuestDef BONUS = new QuestDef(QUEST_BONUS, QUESTS.size(), 100);

    private final UserDailyLoginRepository loginRepository;
    private final UserDailyQuestRepository questRepository;
    private final UserDiscoveryRepository discoveryRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;
    private final ShopService shopService;

    public static LocalDate today() {
        return LocalDate.now(ZONE);
    }

    /** Returns today's state, creating today's quest rows on first access. */
    @Transactional
    public DailyStateDTO getState(UUID userId) {
        LocalDate today = today();
        ensureRows(userId, today);
        return buildState(userId, today);
    }

    @Transactional
    public DailyStateDTO claimLogin(UUID userId) {
        LocalDate today = today();
        ensureRows(userId, today);
        UserDailyLogin login = loginRepository.findForUpdate(userId)
                .orElseThrow(() -> AppException.notFound("Daily login state not found"));

        if (today.equals(login.getLastClaimDate())) {
            throw AppException.conflict("Daily login already claimed today");
        }

        StreakStep step = nextStreak(login.getLastClaimDate(), today, login.getCurrentStreak(), login.getShields());
        int streak = step.streak();
        LoginGift gift = LOGIN_REWARDS.get((streak - 1) % LOGIN_REWARDS.size());

        login.setCurrentStreak(streak);
        login.setBestStreak(Math.max(login.getBestStreak(), streak));
        login.setLastClaimDate(today);
        login.setTotalClaims(login.getTotalClaims() + 1);
        login.setShields(login.getShields() - step.shieldsUsed());
        login.setShieldsUsedTotal(login.getShieldsUsedTotal() + step.shieldsUsed());
        DailyStateDTO.Grant granted = give(userId, today, login, gift);
        loginRepository.save(login);

        userProgressService.addXp(userId, LOGIN_XP);
        return buildState(userId, today, step.shieldsUsed(), granted);
    }

    /** Hands over a login gift; a full bag gets the item's shop price in coins instead. */
    private DailyStateDTO.Grant give(UUID userId, LocalDate today, UserDailyLogin login, LoginGift gift) {
        String ref = today.toString();
        switch (gift.kind()) {
            case GIFT_COINS -> {
                coinService.earn(userId, CoinService.REASON_LOGIN, ref, gift.amount());
                return new DailyStateDTO.Grant(GIFT_COINS, null, gift.amount(), 0);
            }
            case GIFT_ITEM -> {
                boolean given;
                if (ShopService.STREAK_SHIELD.equals(gift.code())) {
                    // Shields live on the login row, which this claim already holds locked.
                    given = login.getShields() < MAX_SHIELDS;
                    if (given) login.setShields(login.getShields() + 1);
                } else {
                    given = shopService.grantItem(userId, gift.code());
                }
                int coinsInstead = 0;
                if (!given) {
                    coinsInstead = ShopService.price(gift.code());
                    coinService.earn(userId, CoinService.REASON_LOGIN, ref, coinsInstead);
                }
                return new DailyStateDTO.Grant(GIFT_ITEM, gift.code(), 1, coinsInstead);
            }
            default -> {
                String frame = shopService.nextGiftFrame(userId);
                if (frame != null && shopService.grantItem(userId, frame)) {
                    return new DailyStateDTO.Grant(GIFT_CHEST, frame, 1, 0);
                }
                coinService.earn(userId, CoinService.REASON_LOGIN, ref, CHEST_COINS);
                return new DailyStateDTO.Grant(GIFT_CHEST, null, CHEST_COINS, 0);
            }
        }
    }

    @Transactional
    public DailyStateDTO claimQuest(UUID userId, String code) {
        LocalDate today = today();
        ensureRows(userId, today);

        if (QUEST_BONUS.equals(code)) {
            UserDailyQuest bonus = lockQuest(userId, today, QUEST_BONUS);
            if (bonus.isClaimed()) throw AppException.conflict("Bonus already claimed");
            long claimed = questRepository.findByUserIdAndQuestDate(userId, today).stream()
                    .filter(q -> !QUEST_BONUS.equals(q.getQuestCode()) && q.isClaimed()).count();
            if (claimed < QUESTS.size()) throw AppException.badRequest("Claim all daily quests first");
            markClaimed(bonus);
            userProgressService.addXp(userId, bonus.getRewardXp());
            coinService.earnForXp(userId, CoinService.REASON_QUEST, today + ":" + QUEST_BONUS, bonus.getRewardXp());
            UserDailyLogin login = loginRepository.findForUpdate(userId)
                    .orElseThrow(() -> AppException.notFound("Daily login state not found"));
            if (login.getShields() < MAX_SHIELDS) {
                login.setShields(login.getShields() + 1);
                loginRepository.save(login);
            }
            return buildState(userId, today);
        }

        UserDailyQuest quest = lockQuest(userId, today, code);
        if (quest.isClaimed()) throw AppException.conflict("Quest already claimed");
        if (progressOf(userId, today, quest) < quest.getTarget()) {
            throw AppException.badRequest("Quest is not completed yet");
        }
        markClaimed(quest);
        userProgressService.addXp(userId, quest.getRewardXp());
        coinService.earnForXp(userId, CoinService.REASON_QUEST, today + ":" + code, quest.getRewardXp());
        return buildState(userId, today);
    }

    // ── internals ───────────────────────────────────────────────────────────

    private void ensureRows(UUID userId, LocalDate today) {
        loginRepository.insertIfAbsent(userId);
        for (QuestDef def : QUESTS) {
            questRepository.insertIfAbsent(userId, today, def.code(), def.target(), def.rewardXp());
        }
        questRepository.insertIfAbsent(userId, today, BONUS.code(), BONUS.target(), BONUS.rewardXp());
    }

    private UserDailyQuest lockQuest(UUID userId, LocalDate today, String code) {
        return questRepository.findForUpdate(userId, today, code)
                .orElseThrow(() -> AppException.notFound("Unknown daily quest: " + code));
    }

    private void markClaimed(UserDailyQuest quest) {
        quest.setClaimed(true);
        quest.setClaimedAt(LocalDateTime.now());
        questRepository.save(quest);
    }

    /** Start/end of {@code day} expressed in the JVM zone used by {@code discovered_at}. */
    private LocalDateTime[] dayRange(LocalDate day) {
        ZoneId jvm = ZoneId.systemDefault();
        LocalDateTime from = day.atStartOfDay(ZONE).withZoneSameInstant(jvm).toLocalDateTime();
        LocalDateTime to = day.plusDays(1).atStartOfDay(ZONE).withZoneSameInstant(jvm).toLocalDateTime();
        return new LocalDateTime[]{from, to};
    }

    private int progressOf(UUID userId, LocalDate today, UserDailyQuest quest) {
        long value = switch (quest.getQuestCode()) {
            case QUEST_LOGIN -> loginRepository.findById(userId)
                    .map(l -> today.equals(l.getLastClaimDate()) ? 1L : 0L).orElse(0L);
            case QUEST_DISCOVER -> {
                LocalDateTime[] r = dayRange(today);
                yield discoveryRepository.countDiscoveriesBetween(userId, r[0], r[1]);
            }
            case QUEST_PROVINCES -> {
                LocalDateTime[] r = dayRange(today);
                yield discoveryRepository.countDistinctProvincesBetween(userId, r[0], r[1]);
            }
            default -> 0L;
        };
        return (int) Math.min(value, quest.getTarget());
    }

    private DailyStateDTO buildState(UUID userId, LocalDate today) {
        return buildState(userId, today, 0, null);
    }

    private DailyStateDTO buildState(UUID userId, LocalDate today, int shieldsUsed, DailyStateDTO.Grant granted) {
        UserDailyLogin login = loginRepository.findById(userId).orElseThrow();
        boolean claimedToday = today.equals(login.getLastClaimDate());
        int missed = login.getLastClaimDate() == null || claimedToday ? 0 : missedDays(login.getLastClaimDate(), today);
        // Alive when claimed today/yesterday, or when shields cover every missed day.
        boolean alive = login.getLastClaimDate() != null && login.getCurrentStreak() > 0
                && (claimedToday || missed <= login.getShields());
        int effectiveStreak = alive ? login.getCurrentStreak() : 0;
        int missedDaysCovered = alive && !claimedToday ? missed : 0;

        // Position inside the 7-day cycle: how many days are already claimed.
        int claimedInCycle = effectiveStreak == 0 ? 0
                : ((effectiveStreak - 1) % LOGIN_REWARDS.size()) + 1;
        // A finished cycle (7/7) that is not claimed today starts again from day 1.
        if (!claimedToday && claimedInCycle == LOGIN_REWARDS.size()) claimedInCycle = 0;

        // The chest shows the frame it holds for this player (coins once they own every frame).
        String chestFrame = shopService.nextGiftFrame(userId);
        List<DailyStateDTO.Day> week = new ArrayList<>();
        for (int d = 1; d <= LOGIN_REWARDS.size(); d++) {
            String status;
            if (d <= claimedInCycle) status = "CLAIMED";
            else if (!claimedToday && d == claimedInCycle + 1) status = "TODAY";
            else status = "UPCOMING";
            LoginGift gift = LOGIN_REWARDS.get(d - 1);
            boolean frameChest = GIFT_CHEST.equals(gift.kind()) && chestFrame != null;
            week.add(new DailyStateDTO.Day(d, LOGIN_XP, status, gift.kind(),
                    frameChest ? chestFrame : gift.code(), frameChest ? 1 : gift.amount()));
        }
        int todayReward = claimedToday ? 0 : LOGIN_XP;

        List<UserDailyQuest> rows = questRepository.findByUserIdAndQuestDate(userId, today);
        List<DailyStateDTO.Quest> quests = new ArrayList<>();
        int claimedCount = 0;
        for (QuestDef def : QUESTS) {
            UserDailyQuest row = rows.stream().filter(q -> q.getQuestCode().equals(def.code())).findFirst().orElseThrow();
            int progress = progressOf(userId, today, row);
            if (row.isClaimed()) claimedCount++;
            quests.add(new DailyStateDTO.Quest(def.code(), row.getTarget(), progress, row.getRewardXp(),
                    progress >= row.getTarget(), row.isClaimed()));
        }
        UserDailyQuest bonusRow = rows.stream().filter(q -> QUEST_BONUS.equals(q.getQuestCode())).findFirst().orElseThrow();
        DailyStateDTO.Bonus bonus = new DailyStateDTO.Bonus(bonusRow.getRewardXp(),
                !bonusRow.isClaimed() && claimedCount == QUESTS.size(), bonusRow.isClaimed(),
                login.getShields() < MAX_SHIELDS);

        ZonedDateTime now = ZonedDateTime.now(ZONE);
        long seconds = Duration.between(now, today.plusDays(1).atStartOfDay(ZONE)).getSeconds();
        ProgressResponseDTO progress = userProgressService.getProgress(userId);

        return new DailyStateDTO(today, Math.max(seconds, 0),
                new DailyStateDTO.Login(effectiveStreak, login.getBestStreak(), claimedToday, !claimedToday,
                        todayReward, week, login.getShields(), MAX_SHIELDS, missedDaysCovered, shieldsUsed, granted),
                quests, bonus, progress);
    }
}
