package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SchoolClassRepository extends JpaRepository<SchoolClass, UUID> {
    List<SchoolClass> findByTeacherId(UUID teacherId);
    List<SchoolClass> findBySchoolId(UUID schoolId);
    boolean existsByIdAndTeacherId(UUID id, UUID teacherId);
}

