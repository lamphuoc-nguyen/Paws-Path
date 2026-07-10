package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.StudentEarthActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StudentEarthActivityRepository extends JpaRepository<StudentEarthActivity, UUID> {
    List<StudentEarthActivity> findBySessionId(UUID sessionId);
    List<StudentEarthActivity> findByStudentId(UUID studentId);
    List<StudentEarthActivity> findBySessionIdOrderByOccurredAtDesc(UUID sessionId);

    @Query("SELECT a FROM StudentEarthActivity a WHERE a.schoolClass.id = :classId ORDER BY a.occurredAt DESC")
    List<StudentEarthActivity> findByClassIdOrderByOccurredAtDesc(UUID classId);
}

