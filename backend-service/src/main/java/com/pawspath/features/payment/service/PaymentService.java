package com.pawspath.features.payment.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.payment.dto.PaymentDtos.CheckoutResponse;
import com.pawspath.features.payment.dto.PaymentDtos.ParentCheckoutRequest;
import com.pawspath.features.payment.dto.PaymentDtos.PaymentResult;
import com.pawspath.features.payment.entity.PaymentTransaction;
import com.pawspath.features.payment.repository.PaymentTransactionRepository;
import com.pawspath.features.school.common.entity.School;
import com.pawspath.features.school.common.repository.SchoolRepository;
import com.pawspath.features.subscription.entity.Plan;
import com.pawspath.features.subscription.entity.Subscription;
import com.pawspath.features.subscription.service.SubscriptionService;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * VNPay checkout. A checkout creates a PENDING transaction; the plan is activated only when VNPay's
 * signed callback (IPN, or the return URL the browser lands on) confirms the payment. Both callbacks
 * go through {@link #confirm}, which is idempotent and row-locked, so whichever arrives first wins.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private static final String OWNER_USER = "USER";
    private static final String OWNER_SCHOOL = "SCHOOL";

    private final VnPayClient vnPayClient;
    private final PaymentTransactionRepository transactionRepository;
    private final SubscriptionService subscriptionService;
    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final ObjectMapper objectMapper;

    public enum Outcome { CONFIRMED, ALREADY_CONFIRMED, INVALID_SIGNATURE, NOT_FOUND, INVALID_AMOUNT }

    public record Confirmation(Outcome outcome, PaymentTransaction transaction) {}

    // ── Checkout ──────────────────────────────────────────────────────────────

    @Transactional
    public CheckoutResponse createParentCheckout(UUID parentId, ParentCheckoutRequest request, String clientIp) {
        User student = userRepository.findById(request.studentId())
                .filter(u -> u.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> AppException.notFound("Student not found"));
        // The parent who created the child, or a parent with an active link to it (e.g. a
        // school-created student) — the same parents who see the child on their dashboard
        boolean managesChild = parentId.equals(student.getManagedById()) && "PARENT".equals(student.getManagedByType());
        boolean linkedToChild = parentStudentLinkRepository
                .existsByParentIdAndStudentIdAndStatus(parentId, student.getId(), "ACTIVE");
        if (!managesChild && !linkedToChild) {
            throw AppException.forbidden("You do not have permission to upgrade this student.");
        }
        Plan plan = subscriptionService.resolvePurchasablePlan(request.planId(), "PERSONAL");
        return startCheckout(student.getId(), OWNER_USER, plan, parentId, clientIp);
    }

    @Transactional
    public CheckoutResponse createSchoolCheckout(UUID adminId, String clientIp) {
        School school = schoolRepository.findByOwnerId(adminId)
                .orElseThrow(() -> AppException.forbidden("Admin does not own any school"));
        Plan plan = subscriptionService.resolvePurchasablePlan("SCHOOL", "SCHOOL");
        return startCheckout(school.getId(), OWNER_SCHOOL, plan, adminId, clientIp);
    }

    private CheckoutResponse startCheckout(UUID ownerId, String ownerType, Plan plan, UUID payerId, String clientIp) {
        vnPayClient.requireConfigured(); // fail before creating a transaction nobody can pay
        String txnRef = UUID.randomUUID().toString().replace("-", "");
        PaymentTransaction transaction = transactionRepository.save(PaymentTransaction.builder()
                .txnRef(txnRef)
                .ownerId(ownerId)
                .ownerType(ownerType)
                .plan(plan)
                .payerId(payerId)
                .amount(plan.getPrice())
                .currency(plan.getCurrency())
                .build());

        // ASCII only: VNPay shows this on its page and rejects some non-ASCII input
        String orderInfo = "Paws Path " + plan.getCode() + " " + txnRef.substring(0, 8);
        String paymentUrl = vnPayClient.buildPaymentUrl(
                txnRef, transaction.getAmount().longValueExact(), orderInfo, clientIp);
        log.info("VNPay checkout {} created: {} {} for {} {}", txnRef, plan.getCode(), plan.getPrice(), ownerType, ownerId);
        return new CheckoutResponse(paymentUrl, txnRef);
    }

    // ── Callbacks ─────────────────────────────────────────────────────────────

    /**
     * Applies VNPay's signed result to the transaction. Activates the plan on success.
     * Safe to call more than once for the same payment.
     */
    @Transactional
    public Confirmation confirm(Map<String, String> params) {
        if (!vnPayClient.verify(params)) {
            log.warn("VNPay callback with invalid signature for {}", params.get("vnp_TxnRef"));
            return new Confirmation(Outcome.INVALID_SIGNATURE, null);
        }

        PaymentTransaction transaction = transactionRepository.findByTxnRefForUpdate(params.get("vnp_TxnRef"))
                .orElse(null);
        if (transaction == null) {
            return new Confirmation(Outcome.NOT_FOUND, null);
        }
        if (!amountMatches(params.get("vnp_Amount"), transaction.getAmount())) {
            log.warn("VNPay callback for {} with wrong amount {}", transaction.getTxnRef(), params.get("vnp_Amount"));
            return new Confirmation(Outcome.INVALID_AMOUNT, transaction);
        }
        if (!PaymentTransaction.STATUS_PENDING.equals(transaction.getStatus())) {
            return new Confirmation(Outcome.ALREADY_CONFIRMED, transaction);
        }

        LocalDateTime now = LocalDateTime.now();
        transaction.setGatewayTransactionId(params.get("vnp_TransactionNo"));
        transaction.setGatewayResponse(toJson(params));
        transaction.setUpdatedAt(now);

        boolean paid = "00".equals(params.get("vnp_ResponseCode")) && "00".equals(params.get("vnp_TransactionStatus"));
        if (paid) {
            Subscription subscription = subscriptionService.activatePaidPlan(
                    transaction.getOwnerId(), transaction.getOwnerType(), transaction.getPlan(), transaction.getAmount());
            transaction.setStatus(PaymentTransaction.STATUS_SUCCESS);
            transaction.setSubscriptionId(subscription.getId());
            transaction.setPaidAt(now);
            log.info("VNPay payment {} succeeded; {} active for {} {}", transaction.getTxnRef(),
                    transaction.getPlan().getCode(), transaction.getOwnerType(), transaction.getOwnerId());
        } else {
            transaction.setStatus(PaymentTransaction.STATUS_FAILED);
            log.info("VNPay payment {} failed: response {} / status {}", transaction.getTxnRef(),
                    params.get("vnp_ResponseCode"), params.get("vnp_TransactionStatus"));
        }
        transactionRepository.save(transaction);
        return new Confirmation(Outcome.CONFIRMED, transaction);
    }

    /** The browser's return from VNPay: same verification and processing as the IPN. */
    @Transactional
    public PaymentResult handleReturn(Map<String, String> params) {
        Confirmation confirmation = confirm(params);
        return switch (confirmation.outcome()) {
            case INVALID_SIGNATURE -> throw AppException.badRequest("Chữ ký VNPay không hợp lệ");
            case NOT_FOUND -> throw AppException.notFound("Không tìm thấy giao dịch");
            case INVALID_AMOUNT -> throw AppException.badRequest("Số tiền không khớp với giao dịch");
            case CONFIRMED, ALREADY_CONFIRMED -> toResult(confirmation.transaction());
        };
    }

    private static PaymentResult toResult(PaymentTransaction t) {
        return new PaymentResult(t.getTxnRef(), t.getStatus(), t.getOwnerType(), t.getPlan().getCode(),
                t.getAmount(), t.getPaidAt());
    }

    /** vnp_Amount is the VND amount × 100. */
    private static boolean amountMatches(String vnpAmount, BigDecimal expectedVnd) {
        try {
            return new BigDecimal(vnpAmount).compareTo(expectedVnd.multiply(BigDecimal.valueOf(100))) == 0;
        } catch (NumberFormatException | NullPointerException e) {
            return false;
        }
    }

    private String toJson(Map<String, String> params) {
        try {
            return objectMapper.writeValueAsString(params);
        } catch (JsonProcessingException e) {
            return null;
        }
    }
}
