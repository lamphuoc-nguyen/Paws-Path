package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.school.teacher.dto.TeacherStudentDto;
import com.pawspath.features.school.teacher.service.TeacherService;
import com.pawspath.features.user.dto.ReviewProgressDtos;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.ReviewProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * What a student remembers from Memory Trip and Memory Quiz, for the adults around them: a parent
 * sees their linked children, a teacher sees the classes they own.
 */
@Service
@RequiredArgsConstructor
public class ReviewProgressService {

    private final ReviewProgressRepository progressRepository;
    private final ParentStudentLinkRepository linkRepository;
    private final TeacherService teacherService;

    @Transactional(readOnly = true)
    public ReviewProgressDtos.Summary forParent(UUID parentId, UUID studentId) {
        if (!linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, studentId, "ACTIVE")) {
            throw AppException.forbidden("You can only see your own children's progress");
        }
        return summaries(List.of(studentId)).stream().findFirst()
                .orElseThrow(() -> AppException.notFound("Student not found"));
    }

    /** The signed-in player's own summary (the lobby's "places to review" nudge). */
    @Transactional(readOnly = true)
    public ReviewProgressDtos.Summary forSelf(UUID userId) {
        return summaries(List.of(userId)).stream().findFirst()
                .orElseThrow(() -> AppException.notFound("Player not found"));
    }

    /** One summary per student in the class (the teacher must own it). */
    @Transactional(readOnly = true)
    public List<ReviewProgressDtos.Summary> forTeacherClass(UUID teacherId, UUID classId) {
        List<UUID> ids = teacherService.getStudentsInClass(teacherId, classId).stream()
                .map(TeacherStudentDto::getId).toList();
        return summaries(ids);
    }

    private List<ReviewProgressDtos.Summary> summaries(List<UUID> ids) {
        return progressRepository.summaries(ids, QuizService.MASTERED_LEVEL, Instant.now().minus(Duration.ofDays(7)));
    }
}
