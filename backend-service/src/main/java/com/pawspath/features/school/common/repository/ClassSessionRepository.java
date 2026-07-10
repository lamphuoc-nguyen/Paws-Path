package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.ClassSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface ClassSessionRepository extends JpaRepository<ClassSession, UUID> {
    List<ClassSession> findByStatus(String status);
    List<ClassSession> findBySchoolClassIdAndStatus(UUID classId, String status);
    
    // For orphan cleanup
    List<ClassSession> findByStatusAndStartedAtBefore(String status, LocalDateTime cutoffTime);
}

