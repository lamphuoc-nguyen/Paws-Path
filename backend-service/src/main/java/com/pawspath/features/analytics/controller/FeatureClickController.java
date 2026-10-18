package com.pawspath.features.analytics.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.analytics.dto.FeatureClickDtos.ClickBatchRequest;
import com.pawspath.features.analytics.dto.FeatureClickDtos.FeatureUsageReport;
import com.pawspath.features.analytics.service.FeatureClickService;
import com.pawspath.features.auth.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Feature Analytics", description = "Đếm số lần bấm vào từng tính năng")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class FeatureClickController {

    private final FeatureClickService service;

    @Operation(summary = "Gửi số lần bấm của người dùng hiện tại (gộp theo lô)")
    @PostMapping("/api/analytics/clicks")
    public ResponseEntity<Void> record(@AuthenticationPrincipal UserDetails principal,
                                       @RequestBody ClickBatchRequest request) {
        if (!(principal instanceof User user)) throw AppException.unauthorized("Authentication required");
        service.record(user.getId(), user.getRole(), request == null ? null : request.clicks());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Báo cáo lượt bấm theo tính năng (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin/analytics/features")
    public ResponseEntity<ApiResponse<FeatureUsageReport>> report(
            @RequestParam(defaultValue = "30") int days,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String feature) {
        return ResponseEntity.ok(ApiResponse.ok(service.report(days, role, feature)));
    }
}
