package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, UUID> {
    List<AttendanceRecord> findByAttendanceId(UUID attendanceId);
    List<AttendanceRecord> findByStudentId(UUID studentId);
    java.util.Optional<AttendanceRecord> findByAttendanceIdAndStudentId(UUID attendanceId, UUID studentId);
    List<AttendanceRecord> findByAttendance_SchoolClass_SchoolId(UUID schoolId);
}

