package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.TeacherFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TeacherFeedbackRepository extends JpaRepository<TeacherFeedback, UUID> {
    List<TeacherFeedback> findByStudentId(UUID studentId);
    List<TeacherFeedback> findBySchoolClassId(UUID classId);
}

