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
 * The Paw Coins shop: cosmetics and search helpers only. Nothing here sells XP, levels or
 * learning content, and there are no random rewards.
 */
@Service
@RequiredArgsConstructor
public class ShopService {

    public enum Kind { HELPER, FRAME }

    public record Def(String code, Kind kind, int price, int maxOwned) {
    }

    public static final String SPARKLE_HINT = "SPARKLE_HINT";
    public static final String STREAK_SHIELD = "STREAK_SHIELD";
    static final String FRAME_PREFIX = "FRAME_";

    /** Catalog, in shop order. */
    static final Map<String, Def> CATALOG = new LinkedHashMap<>();

    static {
        // Helpers: guide the search without doing it for the player.
        add(new Def(SPARKLE_HINT, Kind.HELPER, 40, 5));
        add(new Def(STREAK_SHIELD, Kind.HELPER, 60, DailyRewardService.MAX_SHIELDS));
        // Avatar frames (owned once; one equipped at a time).
        add(new Def("FRAME_GOLD", Kind.FRAME, 100, 1));
        add(new Def("FRAME_LEAF", Kind.FRAME, 120, 1));
        add(new Def("FRAME_OCEAN", Kind.FRAME, 150, 1));
        add(new Def("FRAME_FLAME", Kind.FRAME, 200, 1));
        add(new Def("FRAME_RAINBOW", Kind.FRAME, 300, 1));
    }

    private static void add(Def d) {
        CATALOG.put(d.code(), d);
    }

    private final CoinService coinService;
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
        }).toList();

        String equippedFrame = owned.values().stream()
                .filter(r -> r.isEquipped() && r.getItemCode().startsWith(FRAME_PREFIX) && r.getQuantity() > 0)
                .map(UserShopItem::getItemCode).findFirst().orElse(null);

        List<ShopDtos.LedgerEntry> history = ledgerRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(e -> new ShopDtos.LedgerEntry(e.getAmount(), e.getReason(), e.getCreatedAt()))
                .toList();
        return new ShopDtos.State(balance, items, equippedFrame, history);
    }

    @Transactional
    public ShopDtos.State buy(UUID userId, String code) {
        Def def = CATALOG.get(code);
        if (def == null) throw AppException.notFound("Unknown shop item");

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

        int owned = itemRepository.findById(key(userId, code)).map(UserShopItem::getQuantity).orElse(0);
        if (owned >= def.maxOwned()) {
            throw AppException.conflict(def.kind() == Kind.FRAME ? "Already owned" : "You can't hold more of this item");
        }
        coinService.spend(userId, def.price(), code);
        itemRepository.addQuantity(userId, code, 1);
        if (def.kind() == Kind.FRAME) itemRepository.equipOnly(userId, FRAME_PREFIX, code); // wear it right away
        return getState(userId);
    }

    /** Wears an owned avatar frame; {@code null} takes the frame off. */
    @Transactional
    public ShopDtos.State equipFrame(UUID userId, String code) {
        if (code != null) {
            Def def = CATALOG.get(code);
            if (def == null || def.kind() != Kind.FRAME) throw AppException.badRequest("Not an avatar frame");
            boolean owned = itemRepository.findById(key(userId, code)).map(r -> r.getQuantity() > 0).orElse(false);
            if (!owned) throw AppException.badRequest("Buy this frame first");
        }
        itemRepository.equipOnly(userId, FRAME_PREFIX, code == null ? "" : code);
        return getState(userId);
    }

    /** Uses one sparkle hint (the client then flies to the nearest unfound landmark). */
    @Transactional
    public ShopDtos.State useHint(UUID userId) {
        if (itemRepository.useOne(userId, SPARKLE_HINT) == 0) throw AppException.badRequest("No sparkle hints left");
        return getState(userId);
    }

    private static UserShopItem.Key key(UUID userId, String code) {
        UserShopItem.Key k = new UserShopItem.Key();
        k.setUserId(userId);
        k.setItemCode(code);
        return k;
    }
}
