package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.school.session.service.ClassActivityLogger;
import com.pawspath.features.user.dto.PassportDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/** Passport stamps: visiting a landmark stamps it once and grants XP the first time. */
@Service
@RequiredArgsConstructor
public class PassportService {

    /** XP for the first visit to a landmark (one-time; ~195 landmarks in total). */
    public static final int STAMP_XP = 30;

    private final UserLandmarkStampRepository stampRepository;
    private final LandmarkRepository landmarkRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;
    private final ClassActivityLogger classActivityLogger;

    @Transactional(readOnly = true)
    public PassportDtos.Passport getPassport(UUID userId) {
        List<PassportDtos.Stamp> stamps = stampRepository.findStamps(userId).stream()
                .map(v -> new PassportDtos.Stamp(v.getLandmarkId(), v.getCountryIso2(), v.getStampedAt()))
                .toList();
        return new PassportDtos.Passport(landmarkRepository.count(), stamps);
    }

    @Transactional
    public PassportDtos.StampResult stamp(UUID userId, UUID landmarkId) {
        Landmark landmark = landmarkRepository.findById(landmarkId)
                .orElseThrow(() -> AppException.notFound("Landmark not found"));

        boolean isNew = stampRepository.insertIfAbsent(userId, landmarkId) == 1;
        ProgressResponseDTO progress = isNew
                ? userProgressService.addXp(userId, STAMP_XP)
                : userProgressService.getProgress(userId);
        if (isNew) coinService.earnForXp(userId, CoinService.REASON_STAMP, landmarkId.toString(), STAMP_XP);

        classActivityLogger.logIfInLiveSession(userId, ClassActivityLogger.LANDMARK_VISIT, landmarkId.toString());

        var row = stampRepository.findByUserIdAndLandmarkId(userId, landmarkId)
                .orElseThrow(() -> new IllegalStateException("Stamp missing right after insert"));
        PassportDtos.Stamp stamp = new PassportDtos.Stamp(landmarkId, landmark.getCountryIso2(), row.getStampedAt());

        return new PassportDtos.StampResult(isNew, isNew ? STAMP_XP : 0, stamp,
                stampRepository.countByUserId(userId), progress);
    }
}
