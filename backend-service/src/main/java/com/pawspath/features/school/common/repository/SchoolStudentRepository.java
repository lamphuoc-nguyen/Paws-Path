package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.SchoolStudent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SchoolStudentRepository extends JpaRepository<SchoolStudent, UUID> {
    List<SchoolStudent> findBySchoolClassId(UUID classId);
    List<SchoolStudent> findBySchoolId(UUID schoolId);
    java.util.Optional<SchoolStudent> findByStudentId(UUID studentId);
    void deleteByStudentIdAndSchoolId(UUID studentId, UUID schoolId);
    java.util.Optional<SchoolStudent> findBySchoolIdAndStudentIdAndAcademicYear(UUID schoolId, UUID studentId, String academicYear);
}

