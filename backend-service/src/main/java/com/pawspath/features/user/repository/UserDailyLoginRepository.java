package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserDailyLogin;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserDailyLoginRepository extends JpaRepository<UserDailyLogin, UUID> {

    @Modifying
    @Query(value = "INSERT INTO user_daily_login (user_id) VALUES (:userId) ON CONFLICT (user_id) DO NOTHING",
            nativeQuery = true)
    void insertIfAbsent(@Param("userId") UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM UserDailyLogin d WHERE d.userId = :userId")
    Optional<UserDailyLogin> findForUpdate(@Param("userId") UUID userId);
}
