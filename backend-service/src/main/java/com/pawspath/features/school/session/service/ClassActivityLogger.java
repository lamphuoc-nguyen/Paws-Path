package com.pawspath.features.school.session.service;

import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.school.common.entity.ClassSession;
import com.pawspath.features.school.common.entity.StudentEarthActivity;
import com.pawspath.features.school.common.repository.ClassSessionRepository;
import com.pawspath.features.school.common.repository.SchoolStudentRepository;
import com.pawspath.features.school.common.repository.StudentEarthActivityRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.UUID;

/**
 * Logs what a student does on the map while their class has a live session, for the teacher's
 * and parent's activity endpoints. Best effort: the row is written in its own transaction and any
 * failure is only logged, so it can never undo or fail the discovery or stamp that triggered it.
 */
@Slf4j
@Service
public class ClassActivityLogger {

    public static final String DISCOVERY = "DISCOVERY";
    public static final String LANDMARK_VISIT = "LANDMARK_VISIT";

    private final SchoolStudentRepository schoolStudentRepository;
    private final ClassSessionRepository sessionRepository;
    private final StudentEarthActivityRepository activityRepository;
    private final UserRepository userRepository;
    private final TransactionTemplate requiresNew;

    public ClassActivityLogger(SchoolStudentRepository schoolStudentRepository,
                               ClassSessionRepository sessionRepository,
                               StudentEarthActivityRepository activityRepository,
                               UserRepository userRepository,
                               PlatformTransactionManager transactionManager) {
        this.schoolStudentRepository = schoolStudentRepository;
        this.sessionRepository = sessionRepository;
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
        this.requiresNew = new TransactionTemplate(transactionManager);
        this.requiresNew.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /** Saves one activity row if the student's class has an ACTIVE session; otherwise nothing. */
    public void logIfInLiveSession(UUID studentId, String actionType, String targetSlug) {
        try {
            requiresNew.executeWithoutResult(tx -> write(studentId, actionType, targetSlug));
        } catch (RuntimeException e) {
            log.warn("Could not log {} for student {}: {}", actionType, studentId, e.getMessage());
        }
    }

    private void write(UUID studentId, String actionType, String targetSlug) {
        schoolStudentRepository.findByStudentId(studentId)
                .filter(ss -> ss.getSchoolClass() != null)
                .ifPresent(ss -> {
                    List<ClassSession> active = sessionRepository
                            .findBySchoolClassIdAndStatus(ss.getSchoolClass().getId(), "ACTIVE");
                    if (active.isEmpty()) return;

                    StudentEarthActivity activity = new StudentEarthActivity();
                    activity.setSession(active.get(0));
                    activity.setSchoolClass(ss.getSchoolClass());
                    activity.setStudent(userRepository.getReferenceById(studentId));
                    activity.setActionType(actionType);
                    activity.setTargetSlug(targetSlug);
                    activityRepository.save(activity);
                });
    }
}
