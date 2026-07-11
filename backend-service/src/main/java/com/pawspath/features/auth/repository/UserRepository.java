package com.pawspath.features.auth.repository;

import com.pawspath.features.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    /**
     * Dọn dẹp các refresh token đã bị thu hồi hoặc hết hạn quá lâu.
     * Được gọi bởi TokenCleanupService theo lịch cron hàng đêm.
     *
     * @param cutoffDate token hết hạn trước mốc này sẽ bị xóa
     * @return số bản ghi được cập nhật
     */
    @Modifying
    @Query("""
            UPDATE User u
            SET u.refreshToken = null,
                u.refreshTokenExpiry = null,
                u.isRefreshTokenRevoked = false
            WHERE u.refreshToken IS NOT NULL
              AND (u.isRefreshTokenRevoked = true OR u.refreshTokenExpiry < :cutoffDate)
            """)
    int cleanupTokens(@Param("cutoffDate") LocalDateTime cutoffDate);

    /** Returns all User records managed by the given parent/guardian. */
    java.util.List<User> findByManagedByIdAndManagedByType(UUID managedById, String managedByType);

    java.util.List<User> findByManagedByIdAndRole(UUID managedById, User.Role role);
}
