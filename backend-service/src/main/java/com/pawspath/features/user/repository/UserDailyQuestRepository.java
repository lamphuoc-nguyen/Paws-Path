package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserDailyQuest;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserDailyQuestRepository extends JpaRepository<UserDailyQuest, UUID> {

    List<UserDailyQuest> findByUserIdAndQuestDate(UUID userId, LocalDate questDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM UserDailyQuest q WHERE q.userId = :userId AND q.questDate = :date AND q.questCode = :code")
    Optional<UserDailyQuest> findForUpdate(@Param("userId") UUID userId,
                                           @Param("date") LocalDate date,
                                           @Param("code") String code);

    @Modifying
    @Query(value = """
            INSERT INTO user_daily_quests (user_id, quest_date, quest_code, target, reward_xp)
            VALUES (:userId, :date, :code, :target, :reward)
            ON CONFLICT (user_id, quest_date, quest_code) DO NOTHING
            """, nativeQuery = true)
    void insertIfAbsent(@Param("userId") UUID userId, @Param("date") LocalDate date,
                        @Param("code") String code, @Param("target") int target, @Param("reward") int reward);
}
