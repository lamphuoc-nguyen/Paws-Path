package com.pawspath.features.school.teacher.service;

import com.pawspath.features.school.common.entity.SchoolClass;
import com.pawspath.features.school.common.repository.SchoolClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClassService {

    private final SchoolClassRepository classRepository;

    @Transactional(readOnly = true)
    public List<SchoolClass> getClassesByTeacher(UUID teacherId) {
        return classRepository.findByTeacherId(teacherId);
    }
    
    @Transactional(readOnly = true)
    public SchoolClass getClassById(UUID classId) {
        return classRepository.findById(classId)
                .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("Class not found"));
    }

    /** Same as {@link #getClassById} but only for the teacher who owns the class. */
    @Transactional(readOnly = true)
    public SchoolClass getClassForTeacher(UUID teacherId, UUID classId) {
        SchoolClass schoolClass = getClassById(classId);
        if (!schoolClass.getTeacher().getId().equals(teacherId)) {
            throw com.pawspath.common.exception.AppException.forbidden("Teacher does not own this class");
        }
        return schoolClass;
    }
}

