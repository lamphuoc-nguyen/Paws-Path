package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** A passport stamp: the player has visited this landmark on the globe. Written via native insert. */
@Entity
@Table(name = "user_landmark_stamps", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_landmark_stamps", columnNames = {"user_id", "landmark_id"})
})
@Getter
@NoArgsConstructor
public class UserLandmarkStamp {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "landmark_id", nullable = false, updatable = false)
    private UUID landmarkId;

    @Column(name = "stamped_at", nullable = false, updatable = false)
    private Instant stampedAt;
}
