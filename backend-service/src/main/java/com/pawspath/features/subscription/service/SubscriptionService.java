package com.pawspath.features.subscription.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.subscription.dto.PlanDto;
import com.pawspath.features.subscription.entity.Plan;
import com.pawspath.features.subscription.entity.Subscription;
import com.pawspath.features.subscription.repository.PlanRepository;
import com.pawspath.features.subscription.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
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

    /**
     * A paid plan that can be bought for {@code audience} (PERSONAL or SCHOOL).
     * Accepts the frontend ids 'monthly' / 'yearly' or a plan code.
     */
    public Plan resolvePurchasablePlan(String planIdOrCode, String audience) {
        Plan plan = planRepository.findByCode(mapFrontendPlanIdToDbCode(planIdOrCode))
                .orElseThrow(() -> AppException.notFound("Plan not found"));
        if (!plan.isActive() || !audience.equals(plan.getTargetAudience())
                || plan.getPrice().signum() <= 0) {
            throw AppException.badRequest("Plan cannot be purchased");
        }
        return plan;
    }

    /**
     * Activates {@code plan} for the owner after a confirmed payment. Only PaymentService calls this.
     * Buying the same plan again while it is still running extends it from its current end date.
     */
    @Transactional
    public Subscription activatePaidPlan(UUID ownerId, String ownerType, Plan plan, BigDecimal pricePaid) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime periodStart = now;

        Optional<Subscription> current = subscriptionRepository.findByOwnerIdAndOwnerTypeAndStatus(ownerId, ownerType, "ACTIVE");
        if (current.isPresent()) {
            Subscription sub = current.get();
            boolean samePlanStillRunning = sub.getPlan().getId().equals(plan.getId())
                    && sub.getExpiredAt() != null && sub.getExpiredAt().isAfter(now);
            if (samePlanStillRunning) {
                periodStart = sub.getExpiredAt();
            }
            sub.setStatus("EXPIRED");
            sub.setExpiredAt(now);
            // Flush so the partial unique index (one ACTIVE per owner) is free before the insert
            subscriptionRepository.saveAndFlush(sub);
        }

        Subscription newSub = Subscription.builder()
                .ownerId(ownerId)
                .ownerType(ownerType)
                .plan(plan)
                .priceAtPurchase(pricePaid)
                .status("ACTIVE")
                .autoRenew(false) // VNPay is one-off; there is no recurring charge
                .startedAt(now)
                .expiredAt(periodEnd(plan, periodStart))
                .build();
        return subscriptionRepository.save(newSub);
    }

    private static LocalDateTime periodEnd(Plan plan, LocalDateTime start) {
        return switch (plan.getBillingCycle()) {
            case "MONTHLY" -> start.plusMonths(1);
            case "YEARLY" -> start.plusYears(1);
            default -> null; // FREE never expires
        };
    }

    private String mapFrontendPlanIdToDbCode(String frontendId) {
        if ("monthly".equalsIgnoreCase(frontendId)) return "PREMIUM_MONTHLY";
        if ("yearly".equalsIgnoreCase(frontendId)) return "PREMIUM_YEARLY";
        if ("free".equalsIgnoreCase(frontendId)) return "FREE";
        return frontendId.toUpperCase();
    }

    /** The owner's ACTIVE subscription, ignoring one whose paid period has already ended. */
    public Optional<Subscription> findCurrent(UUID ownerId, String ownerType) {
        return subscriptionRepository.findByOwnerIdAndOwnerTypeAndStatus(ownerId, ownerType, "ACTIVE")
                .filter(sub -> sub.getExpiredAt() == null || sub.getExpiredAt().isAfter(LocalDateTime.now()));
    }

    public String getActiveSubscriptionCodeForUser(UUID userId) {
        return findCurrent(userId, "USER")
                .map(sub -> sub.getPlan().getCode())
                .orElse("FREE"); // Fallback, also when a paid period has ended
    }
}
