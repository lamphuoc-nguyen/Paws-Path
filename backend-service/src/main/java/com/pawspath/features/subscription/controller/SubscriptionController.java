package com.pawspath.features.subscription.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.subscription.dto.PlanDto;
import com.pawspath.features.subscription.dto.PurchaseRequest;
import com.pawspath.features.subscription.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/subscriptions")
@Tag(name = "Subscription", description = "Quản lý gói cước và thanh toán")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private final UserRepository userRepository;

    @Operation(summary = "Lấy danh sách các gói cước đang mở bán cho cá nhân")
    @GetMapping("/plans")
    public ResponseEntity<ApiResponse<List<PlanDto>>> getPlans() {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", subscriptionService.getActivePersonalPlans()));
    }

    @Operation(summary = "Thanh toán/Nâng cấp gói cước cho học sinh")
    @PreAuthorize("hasRole('PARENT')")
    @PostMapping("/purchase")
    public ResponseEntity<ApiResponse<String>> purchasePlan(
            @Validated @RequestBody PurchaseRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        String result = subscriptionService.purchasePlan(parentId, req);
        return ResponseEntity.ok(ApiResponse.ok(result, null));
    }

    private UUID resolveUserId(UserDetails principal) {
        if (principal == null) return null;
        try {
            return UUID.fromString(principal.getUsername());
        } catch (IllegalArgumentException e) {
            String identifier = principal.getUsername();
            return userRepository.findByEmail(identifier)
                    .or(() -> userRepository.findByUsername(identifier))
                    .map(User::getId)
                    .orElse(null);
        }
    }
}
