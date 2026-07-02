package com.pawspath.features.auth.service;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class TokenCleanupService {

    private static final Logger log = LoggerFactory.getLogger(TokenCleanupService.class);

    private final UserRepository userRepository;

    // Chạy mỗi ngày lúc 00:00 (nửa đêm)
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void cleanupRevokedOrExpiredTokens() {
        log.info("Bắt đầu dọn dẹp các Refresh Token hết hạn hoặc đã bị thu hồi...");

        // Xóa những token đã hết hạn hoặc bị thu hồi quá 30 ngày trước
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);

        int updatedCount = userRepository.cleanupTokens(cutoffDate);
        log.info("Đã dọn dẹp {} refresh token cũ.", updatedCount);
    }
}
