package com.pawspath.features.subscription.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 50)
    private String code;

    @Column(name = "target_audience", nullable = false, length = 10)
    private String targetAudience;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal price = BigDecimal.ZERO;

    @Column(nullable = false, length = 5)
    @Builder.Default
    private String currency = "VND";

    @Column(name = "billing_cycle", nullable = false, length = 10)
    @Builder.Default
    private String billingCycle = "MONTHLY";

    @Column(name = "max_students", nullable = false)
    @Builder.Default
    private Integer maxStudents = 1;

    @Column(name = "max_linked_students", nullable = false)
    @Builder.Default
    private Integer maxLinkedStudents = 2;

    @Column(name = "storage_limit_mb", nullable = false)
    @Builder.Default
    private Integer storageLimitMb = 100;

    @Column(columnDefinition = "jsonb", nullable = false)
    @Builder.Default
    private String features = "{}";

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
