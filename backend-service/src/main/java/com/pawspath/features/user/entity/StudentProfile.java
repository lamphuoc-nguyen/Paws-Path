package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class StudentProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @jakarta.persistence.OneToOne
    @jakarta.persistence.MapsId
    @jakarta.persistence.JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "birth_year", nullable = false)
    private Integer birthYear;

    @Column(name = "age_bracket")
    private String ageBracket;

    @Column(name = "avatar_code")
    private String avatarCode;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
    public String getAgeBracket() { return ageBracket; }
    public void setAgeBracket(String ageBracket) { this.ageBracket = ageBracket; }
    public String getAvatarCode() { return avatarCode; }
    public void setAvatarCode(String avatarCode) { this.avatarCode = avatarCode; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public com.pawspath.features.auth.entity.User getUser() { return user; }
    public void setUser(com.pawspath.features.auth.entity.User user) { this.user = user; }
}

