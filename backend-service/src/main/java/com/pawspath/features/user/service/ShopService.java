package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.ShopDtos;
import com.pawspath.features.user.entity.UserDailyLogin;
import com.pawspath.features.user.entity.UserShopItem;
import com.pawspath.features.user.repository.UserCoinLedgerRepository;
import com.pawspath.features.user.repository.UserDailyLoginRepository;
import com.pawspath.features.user.repository.UserShopItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * The Paw Coins shop: cosmetics (frames, globe backgrounds, badges, hats, companion accessories)
 * and search helpers only. Nothing here sells XP, levels or
 * learning content, and there are no random rewards. Geology badges are earned (BadgeService),
 * not sold; fun badges are sold. Event prizes are catalog items that aren't sold either: they only
 * show in the shop once owned, so they can be worn.
 */
@Service
@RequiredArgsConstructor
public class ShopService {

    /** Wearable kinds use the item code prefix as their slot (one worn per slot). */
    public enum Kind {
        HELPER(null), FRAME("FRAME_"), BACKGROUND("BG_"), BADGE("BADGE_"), HAT("HAT_"), PET("PET_");

        final String prefix;

        Kind(String prefix) {
            this.prefix = prefix;
        }
    }

    /** {@code forSale} is false for event prizes (price 0, only ever granted). */
    public record Def(String code, Kind kind, int price, int maxOwned, boolean forSale) {
    }

    public static final String SPARKLE_HINT = "SPARKLE_HINT";
    public static final String WONDER_WHISPER = "WONDER_WHISPER";
    public static final String STREAK_SHIELD = "STREAK_SHIELD";
    /** Grand prize of the Grand Opening event (EventService). */
    public static final String FRAME_GRAND_OPENING = "FRAME_GRAND_OPENING";

    /** Catalog, in shop order. */
    static final Map<String, Def> CATALOG = new LinkedHashMap<>();

    static {
        // Helpers: guide the search without doing it for the player.
        add(SPARKLE_HINT, Kind.HELPER, 40, 5);
        add(WONDER_WHISPER, Kind.HELPER, 60, 3);
        add(STREAK_SHIELD, Kind.HELPER, 60, DailyRewardService.MAX_SHIELDS);
        // Fun badges (title plates); the geology set is earned instead.
        add("BADGE_FUN_CANDY", Kind.BADGE, 150, 1);
        add("BADGE_FUN_CHEF", Kind.BADGE, 150, 1);
        add("BADGE_FUN_BAKER", Kind.BADGE, 150, 1);
        add("BADGE_FUN_SWEET_CAT", Kind.BADGE, 180, 1);
        add("BADGE_FUN_PRIDE_STAR", Kind.BADGE, 200, 1);
        add("BADGE_FUN_PRIDE_MONTH", Kind.BADGE, 200, 1);
        add("BADGE_FUN_THUNDER", Kind.BADGE, 220, 1);
        add("BADGE_FUN_RACER", Kind.BADGE, 250, 1);
        // Avatar frames.
        add("FRAME_GOLD", Kind.FRAME, 100, 1);
        add("FRAME_LEAF", Kind.FRAME, 120, 1);
        add("FRAME_OCEAN", Kind.FRAME, 150, 1);
        add("FRAME_CRYSTAL", Kind.FRAME, 160, 1);
        add("FRAME_FLAME", Kind.FRAME, 200, 1);
        add("FRAME_LAVA", Kind.FRAME, 220, 1);
        add("FRAME_GALAXY", Kind.FRAME, 260, 1);
        add("FRAME_RAINBOW", Kind.FRAME, 300, 1);
        // Illustrated avatar frames.
        add("FRAME_BUTTERFLY", Kind.FRAME, 240, 1);
        add("FRAME_FLOWER", Kind.FRAME, 240, 1);
        add("FRAME_FOX", Kind.FRAME, 260, 1);
        add("FRAME_BUNNY", Kind.FRAME, 260, 1);
        add("FRAME_SKY", Kind.FRAME, 280, 1);
        add("FRAME_UNICORN", Kind.FRAME, 300, 1);
        add("FRAME_PRINCESS", Kind.FRAME, 320, 1);
        add("FRAME_WIZARD", Kind.FRAME, 340, 1);
        add("FRAME_MOON", Kind.FRAME, 360, 1);
        add("FRAME_HORNS", Kind.FRAME, 380, 1);
        // Globe backgrounds.
        add("BG_CANDY", Kind.BACKGROUND, 120, 1);
        add("BG_AURORA", Kind.BACKGROUND, 150, 1);
        add("BG_SUNSET", Kind.BACKGROUND, 150, 1);
        add("BG_GALAXY", Kind.BACKGROUND, 200, 1);
        // Avatar hats.
        add("HAT_PARTY", Kind.HAT, 100, 1);
        add("HAT_EXPLORER", Kind.HAT, 120, 1);
        add("HAT_NON_LA", Kind.HAT, 150, 1);
        add("HAT_FLOWER", Kind.HAT, 160, 1);
        add("HAT_GRAD", Kind.HAT, 200, 1);
        add("HAT_WIZARD", Kind.HAT, 260, 1);
        add("HAT_CROWN", Kind.HAT, 300, 1);
        // Accessories for Paws, the companion puppy.
        add("PET_BANDANA", Kind.PET, 80, 1);
        add("PET_BOW", Kind.PET, 80, 1);
        add("PET_SCARF", Kind.PET, 100, 1);
        add("PET_GLASSES", Kind.PET, 120, 1);
        add("PET_EXPLORER", Kind.PET, 140, 1);
        add("PET_CAPE", Kind.PET, 180, 1);
        // Event prizes (not sold).
        addPrize(FRAME_GRAND_OPENING, Kind.FRAME);
    }

    private static void add(String code, Kind kind, int price, int maxOwned) {
        CATALOG.put(code, new Def(code, kind, price, maxOwned, true));
    }

    private static void addPrize(String code, Kind kind) {
        CATALOG.put(code, new Def(code, kind, 0, 1, false));
    }

    private final CoinService coinService;
    private final BadgeService badgeService;
    private final UserShopItemRepository itemRepository;
    private final UserCoinLedgerRepository ledgerRepository;
    private final UserDailyLoginRepository loginRepository;

    @Transactional
    public ShopDtos.State getState(UUID userId) {
        int balance = coinService.balance(userId);
        Map<String, UserShopItem> owned = itemRepository.findByUserId(userId).stream()
                .collect(Collectors.toMap(UserShopItem::getItemCode, Function.identity()));
        int shields = loginRepository.findById(userId).map(UserDailyLogin::getShields).orElse(0);

        List<ShopDtos.Item> items = CATALOG.values().stream().map(d -> {
            UserShopItem row = owned.get(d.code());
            int count = STREAK_SHIELD.equals(d.code()) ? shields : row == null ? 0 : row.getQuantity();
            return new ShopDtos.Item(d.code(), d.kind().name(), d.price(), count, d.maxOwned(), row != null && row.isEquipped());
        }).filter(i -> CATALOG.get(i.code()).forSale() || i.owned() > 0).toList();

        List<ShopDtos.Badge> badges = badgeService.geology(userId).stream().map(p -> {
            UserShopItem row = owned.get(p.code());
            return new ShopDtos.Badge(p.code(), p.value(), p.target(), p.unlocked(), row != null && row.isEquipped());
        }).toList();

        List<ShopDtos.LedgerEntry> history = ledgerRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(e -> new ShopDtos.LedgerEntry(e.getAmount(), e.getReason(), e.getCreatedAt()))
                .toList();
        return new ShopDtos.State(balance, items, badges,
                worn(owned, Kind.FRAME), worn(owned, Kind.BACKGROUND), worn(owned, Kind.BADGE),
                worn(owned, Kind.HAT), worn(owned, Kind.PET), history);
    }

    @Transactional
    public ShopDtos.State buy(UUID userId, String code) {
        Def def = CATALOG.get(code);
        if (def == null) throw AppException.notFound("Unknown shop item");
        if (!def.forSale()) throw AppException.badRequest("This item can't be bought");

        if (STREAK_SHIELD.equals(code)) {
            // Shields live with the daily streak (same cap as the bonus chest's free shield).
            loginRepository.insertIfAbsent(userId);
            UserDailyLogin login = loginRepository.findForUpdate(userId)
                    .orElseThrow(() -> AppException.notFound("Daily login state not found"));
            if (login.getShields() >= DailyRewardService.MAX_SHIELDS) throw AppException.conflict("Shields are full");
            coinService.spend(userId, def.price(), code);
            login.setShields(login.getShields() + 1);
            loginRepository.save(login);
            return getState(userId);
        }

        int owned = quantity(userId, code);
        if (owned >= def.maxOwned()) {
            throw AppException.conflict(def.kind() == Kind.HELPER ? "You can't hold more of this item" : "Already owned");
        }
        coinService.spend(userId, def.price(), code);
        itemRepository.addQuantity(userId, code, 1);
        if (def.kind().prefix != null) itemRepository.equipOnly(userId, def.kind().prefix, code); // wear it right away
        return getState(userId);
    }

    /** Wears an owned frame/background/badge/hat/pet accessory (or an unlocked geology badge); {@code code == null} takes it off. */
    @Transactional
    public ShopDtos.State equip(UUID userId, String slot, String code) {
        Kind kind;
        try {
            kind = Kind.valueOf(slot == null ? "" : slot);
        } catch (IllegalArgumentException e) {
            throw AppException.badRequest("Unknown slot");
        }
        if (kind.prefix == null) throw AppException.badRequest("Helpers can't be worn");

        if (code != null) {
            if (!code.startsWith(kind.prefix)) throw AppException.badRequest("Item doesn't fit this slot");
            if (kind == Kind.BADGE && badgeService.isGeology(code)) {
                if (!badgeService.isUnlocked(userId, code)) throw AppException.badRequest("Earn this badge first");
                if (quantity(userId, code) == 0) itemRepository.addQuantity(userId, code, 1); // remember it as owned
            } else {
                Def def = CATALOG.get(code);
                if (def == null || def.kind() != kind) throw AppException.badRequest("Unknown item");
                if (quantity(userId, code) == 0) throw AppException.badRequest("Buy this item first");
            }
        }
        itemRepository.equipOnly(userId, kind.prefix, code == null ? "" : code);
        return getState(userId);
    }

    /** Uses one consumable helper (the client then flies to the hidden landmark or wonder). */
    @Transactional
    public ShopDtos.State use(UUID userId, String code) {
        if (!SPARKLE_HINT.equals(code) && !WONDER_WHISPER.equals(code)) throw AppException.badRequest("This item can't be used");
        if (itemRepository.useOne(userId, code) == 0) throw AppException.badRequest("None left");
        return getState(userId);
    }

    /**
     * Gives the player an item for free (a daily login reward or an event prize): a helper goes in the bag, a frame,
     * background or badge is owned and worn right away. Returns false, changing nothing, when the
     * bag already holds the most allowed. Streak shields are granted by DailyRewardService instead.
     */
    @Transactional
    public boolean grantItem(UUID userId, String code) {
        Def def = CATALOG.get(code);
        if (def == null || STREAK_SHIELD.equals(code)) throw new IllegalArgumentException("Can't gift " + code);
        if (quantity(userId, code) >= def.maxOwned()) return false;
        itemRepository.addQuantity(userId, code, 1);
        if (def.kind().prefix != null) itemRepository.equipOnly(userId, def.kind().prefix, code);
        return true;
    }

    /** The cheapest avatar frame the player doesn't own yet (the day-7 login chest), or null when they own them all. */
    @Transactional(readOnly = true)
    public String nextGiftFrame(UUID userId) {
        java.util.Set<String> owned = itemRepository.findByUserId(userId).stream()
                .filter(i -> i.getQuantity() > 0).map(UserShopItem::getItemCode)
                .collect(Collectors.toSet());
        return CATALOG.values().stream()
                .filter(d -> d.kind() == Kind.FRAME && d.forSale() && !owned.contains(d.code()))
                .min(java.util.Comparator.comparingInt(Def::price))
                .map(Def::code)
                .orElse(null);
    }

    /** Shop price of a catalog item. */
    public static int price(String code) {
        Def def = CATALOG.get(code);
        if (def == null) throw new IllegalArgumentException("Unknown item " + code);
        return def.price();
    }

    private int quantity(UUID userId, String code) {
        UserShopItem.Key k = new UserShopItem.Key();
        k.setUserId(userId);
        k.setItemCode(code);
        return itemRepository.findById(k).map(UserShopItem::getQuantity).orElse(0);
    }

    private static String worn(Map<String, UserShopItem> owned, Kind kind) {
        return owned.values().stream()
                .filter(r -> r.isEquipped() && r.getQuantity() > 0 && r.getItemCode().startsWith(kind.prefix))
                .map(UserShopItem::getItemCode).findFirst().orElse(null);
    }
}
