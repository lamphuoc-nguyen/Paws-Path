package com.pawspath.features.subscription.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.subscription.dto.PlanDto;
import com.pawspath.features.subscription.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Plans on sale. Buying a plan goes through VNPay: see PaymentController. */
@RestController
@RequestMapping("/api/subscriptions")
@Tag(name = "Subscription", description = "Quản lý gói cước")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @Operation(summary = "Lấy danh sách các gói cước đang mở bán cho cá nhân")
    @GetMapping("/plans")
    public ResponseEntity<ApiResponse<List<PlanDto>>> getPlans() {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", subscriptionService.getActivePersonalPlans()));
    }
}
