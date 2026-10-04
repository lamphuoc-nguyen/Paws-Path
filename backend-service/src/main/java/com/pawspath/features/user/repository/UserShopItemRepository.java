package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserShopItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserShopItemRepository extends JpaRepository<UserShopItem, UserShopItem.Key> {

    List<UserShopItem> findByUserId(UUID userId);

    /** Adds {@code delta} to the owned quantity, creating the row if needed. */
    @Modifying
    @Query(value = """
            INSERT INTO user_shop_items (user_id, item_code, quantity) VALUES (:userId, :code, :delta)
            ON CONFLICT (user_id, item_code)
            DO UPDATE SET quantity = user_shop_items.quantity + :delta, updated_at = NOW()
            """, nativeQuery = true)
    int addQuantity(@Param("userId") UUID userId, @Param("code") String code, @Param("delta") int delta);

    /** Uses one of an item; returns 0 when none is left. */
    @Modifying
    @Query(value = """
            UPDATE user_shop_items SET quantity = quantity - 1, updated_at = NOW()
            WHERE user_id = :userId AND item_code = :code AND quantity > 0
            """, nativeQuery = true)
    int useOne(@Param("userId") UUID userId, @Param("code") String code);

    /** Equips {@code code} (if owned) and unequips every other item whose code starts with {@code prefix}. */
    @Modifying
    @Query(value = """
            UPDATE user_shop_items SET equipped = (item_code = :code), updated_at = NOW()
            WHERE user_id = :userId AND item_code LIKE CONCAT(:prefix, '%')
            """, nativeQuery = true)
    int equipOnly(@Param("userId") UUID userId, @Param("prefix") String prefix, @Param("code") String code);
}
