package com.pawspath.features.payment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public final class PaymentDtos {

    private PaymentDtos() {}

    /** Parent buys a personal plan for a child. planId: 'monthly' | 'yearly' (or a plan code). */
    public record ParentCheckoutRequest(
            @NotNull(message = "Student ID is required") UUID studentId,
            @NotBlank(message = "Plan is required") String planId) {}

    /** Where to send the browser, and our order id. */
    public record CheckoutResponse(String paymentUrl, String txnRef) {}

    /** Outcome shown on the payment result page. status: PENDING | SUCCESS | FAILED */
    public record PaymentResult(
            String txnRef,
            String status,
            String ownerType,
            String planCode,
            BigDecimal amount,
            LocalDateTime paidAt) {}

    /** Body VNPay expects back from the IPN call. */
    public record IpnResponse(
            @JsonProperty("RspCode") String rspCode,
            @JsonProperty("Message") String message) {}
}
