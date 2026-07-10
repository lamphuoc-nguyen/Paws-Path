package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, UUID> {
    List<Attendance> findBySchoolClassId(UUID classId);
    Optional<Attendance> findBySchoolClassIdAndDate(UUID classId, LocalDate date);
    List<Attendance> findBySchoolClassIdAndDateBetween(UUID classId, LocalDate from, LocalDate to);
    List<Attendance> findBySchoolClassIdOrderByDateDesc(UUID classId);
}

