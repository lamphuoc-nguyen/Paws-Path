package com.pawspath.features.subscription.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.subscription.dto.PlanDto;
import com.pawspath.features.subscription.dto.PurchaseRequest;
import com.pawspath.features.subscription.entity.Plan;
import com.pawspath.features.subscription.entity.Subscription;
import com.pawspath.features.subscription.repository.PlanRepository;
import com.pawspath.features.subscription.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final PlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    public List<PlanDto> getActivePersonalPlans() {
        return planRepository.findByTargetAudienceAndIsActiveTrue("PERSONAL")
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private PlanDto mapToDto(Plan plan) {
        return PlanDto.builder()
                .id(plan.getId())
                .code(plan.getCode())
                .name(plan.getName())
                .description(plan.getDescription())
                .price(plan.getPrice())
                .currency(plan.getCurrency())
                .billingCycle(plan.getBillingCycle())
                .features(plan.getFeatures())
                .build();
    }

    @Transactional
    public void assignDefaultFreePlan(UUID studentId) {
        Plan freePlan = planRepository.findByCode("FREE")
                .orElseThrow(() -> AppException.badRequest("FREE plan not found"));

        Optional<Subscription> existing = subscriptionRepository.findByOwnerIdAndOwnerTypeAndStatus(studentId, "USER", "ACTIVE");
        if (existing.isEmpty()) {
            Subscription sub = Subscription.builder()
                    .ownerId(studentId)
                    .ownerType("USER")
                    .plan(freePlan)
                    .priceAtPurchase(freePlan.getPrice())
                    .status("ACTIVE")
                    .autoRenew(false)
                    .startedAt(LocalDateTime.now())
                    .build();
            subscriptionRepository.save(sub);
        }
    }

    @Transactional
    public String purchasePlan(UUID parentId, PurchaseRequest request) {
        // Verify parent manages student
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> AppException.notFound("Student not found"));

        if (!parentId.equals(student.getManagedById()) || !"PARENT".equals(student.getManagedByType())) {
            throw AppException.forbidden("You do not have permission to upgrade this student.");
        }

        // Map plan code logic because frontend sends 'monthly' or 'yearly' but DB uses 'PREMIUM_MONTHLY' and 'PREMIUM_YEARLY'
        String planCode = mapFrontendPlanIdToDbCode(request.getPlanId());
        
        Plan targetPlan = planRepository.findByCode(planCode)
                .orElseThrow(() -> AppException.notFound("Plan not found"));

        // Expire any existing active subscription
        Optional<Subscription> existingSub = subscriptionRepository.findByOwnerIdAndOwnerTypeAndStatus(student.getId(), "USER", "ACTIVE");
        existingSub.ifPresent(sub -> {
            sub.setStatus("EXPIRED");
            sub.setExpiredAt(LocalDateTime.now());
            subscriptionRepository.save(sub);
        });

        // Create new subscription (simulating successful payment)
        LocalDateTime expiry = LocalDateTime.now();
        if ("MONTHLY".equals(targetPlan.getBillingCycle())) {
            expiry = expiry.plusMonths(1);
        } else if ("YEARLY".equals(targetPlan.getBillingCycle())) {
            expiry = expiry.plusYears(1);
        } else if ("FREE".equals(targetPlan.getBillingCycle())) {
            expiry = null;
        }

        Subscription newSub = Subscription.builder()
                .ownerId(student.getId())
                .ownerType("USER")
                .plan(targetPlan)
                .priceAtPurchase(targetPlan.getPrice())
                .status("ACTIVE")
                .autoRenew(true)
                .startedAt(LocalDateTime.now())
                .expiredAt(expiry)
                .build();
        subscriptionRepository.save(newSub);

        return "Upgrade successful!";
    }
    
    private String mapFrontendPlanIdToDbCode(String frontendId) {
        if ("monthly".equalsIgnoreCase(frontendId)) return "PREMIUM_MONTHLY";
        if ("yearly".equalsIgnoreCase(frontendId)) return "PREMIUM_YEARLY";
        if ("free".equalsIgnoreCase(frontendId)) return "FREE";
        return frontendId.toUpperCase();
    }
    
    public String getActiveSubscriptionCodeForUser(UUID userId) {
        return subscriptionRepository.findByOwnerIdAndOwnerTypeAndStatus(userId, "USER", "ACTIVE")
                .map(sub -> sub.getPlan().getCode())
                .orElse("FREE"); // Fallback
    }
}
