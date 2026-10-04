package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

/** A shop item a player owns (quantity for consumables; equipped for avatar frames). Native writes. */
@Entity
@Table(name = "user_shop_items")
@IdClass(UserShopItem.Key.class)
@Getter
@NoArgsConstructor
public class UserShopItem {

    @Id
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Id
    @Column(name = "item_code", nullable = false, length = 40, updatable = false)
    private String itemCode;

    @Column(name = "quantity", nullable = false)
    private int quantity;

    @Column(name = "equipped", nullable = false)
    private boolean equipped;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Getter
    @Setter
    @NoArgsConstructor
    @EqualsAndHashCode
    public static class Key implements Serializable {
        private UUID userId;
        private String itemCode;
    }
}
