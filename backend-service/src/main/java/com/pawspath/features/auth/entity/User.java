package com.pawspath.features.auth.entity;

import com.pawspath.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_username", columnList = "username", unique = true),
        @Index(name = "idx_users_role", columnList = "role")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class User extends BaseEntity implements UserDetails {

    // ── Identity — email XOR username ──────────────────────────────────────────
    @Column(nullable = true, unique = true, length = 255)
    private String email;
    // NULL với STUDENT, bắt buộc với tất cả role khác

    @Column(nullable = true, unique = true, length = 50)
    private String username;
    // Bắt buộc với STUDENT (format: ten.ho.XXXX), NULL với role khác

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(nullable = false)
    private String password;

    // ── Role ───────────────────────────────────────────────────────────────────
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private Role role = Role.STUDENT;

    // ── Account state ──────────────────────────────────────────────────────────
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private boolean mustChangePassword = false;
    // TRUE khi account được tạo bởi bên thứ ba (School/Parent tạo cho Student)
    // Buộc đổi pass lần đầu đăng nhập

    @Column(name = "mfa_enabled", nullable = false)
    @Builder.Default
    private boolean mfaEnabled = false;
    // Bắt buộc = TRUE với PARENT, SCHOOL_ADMIN, ADMIN

    // ── Student management fields ──────────────────────────────────────────────
    @Column(name = "managed_by_type", length = 10)
    private String managedByType;
    // NULL với non-student. PARENT hoặc SCHOOL với STUDENT

    @Column(name = "managed_by_id")
    private UUID managedById;
    // FK tới users.id (parent) hoặc schools.id

    @Column(name = "consent_given_by")
    private UUID consentGivenBy;
    // user_id của Parent/School Admin đã tạo và chịu trách nhiệm pháp lý

    @Column(name = "consent_given_at")
    private LocalDateTime consentGivenAt;

    // ── Session & Tokens ───────────────────────────────────────────────────────
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "refresh_token", length = 512)
    private String refreshToken;

    @Column(name = "refresh_token_expiry")
    private LocalDateTime refreshTokenExpiry;

    @Column(name = "is_refresh_token_revoked", nullable = false)
    @Builder.Default
    private boolean isRefreshTokenRevoked = false;

    // ── Player Progression ─────────────────────────────────────────────────────
    @Column(name = "current_level", nullable = false)
    @Builder.Default
    private Integer currentLevel = 1;

    @Column(name = "total_xp", nullable = false)
    @Builder.Default
    private Integer totalXp = 0;

    // ── Relationships ──────────────────────────────────────────────────────────
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private com.pawspath.features.user.entity.UserProfile profile;

    // ── Enums ──────────────────────────────────────────────────────────────────
    public enum Role {
        STUDENT,
        PARENT,        // Phụ huynh / ông bà / người giám hộ
        TEACHER,       // Giáo viên thuộc trường
        SCHOOL_ADMIN,  // Đại diện pháp lý của trường
        ADMIN          // Quản trị hệ thống
    }

    // ── UserDetails implementation ─────────────────────────────────────────────
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        // Spring Security dùng field này làm principal name
        // STUDENT đăng nhập bằng username, các role khác bằng email
        return username != null ? username : email;
    }

    @Override public boolean isAccountNonExpired()     { return true; }
    @Override public boolean isAccountNonLocked()      { return isActive; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled()               { return isActive; }
}
