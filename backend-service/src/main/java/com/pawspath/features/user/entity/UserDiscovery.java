package com.pawspath.features.user.entity;

import com.pawspath.features.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_discoveries", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_discoveries", columnNames = {"user_id", "province_id", "interactable_id"})
}, indexes = {
        @Index(name = "idx_user_discoveries_user_id", columnList = "user_id"),
        @Index(name = "idx_user_discoveries_province_id", columnList = "province_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDiscovery {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "province_id", nullable = false, length = 50)
    private String provinceId;

    @Column(name = "interactable_id", nullable = false, length = 100)
    private String interactableId;

    @CreationTimestamp
    @Column(name = "discovered_at", nullable = false, updatable = false)
    private LocalDateTime discoveredAt;
}
