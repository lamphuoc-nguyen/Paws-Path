package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.Homework;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface HomeworkRepository extends JpaRepository<Homework, UUID> {
    List<Homework> findBySchoolClassId(UUID classId);
}

