package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "user_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "relationship_type")
    private String relationshipType;

    /** DiceBear preset "style:seed" (see AvatarCodes); never a photo. */
    @Column(name = "avatar_code", length = 30)
    private String avatarCode;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

}

