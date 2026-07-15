package com.pawspath.features.subscription.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class PurchaseRequest {
    @NotNull(message = "Student ID is required")
    private UUID studentId;

    @NotBlank(message = "Plan ID or Code is required")
    private String planId; // We can accept code or UUID, frontend sends code (like 'monthly' or 'yearly' but our code is PREMIUM_MONTHLY)

    private String cardNumber;
    private String expiryDate;
    private String cvv;
    private String cardholderName;
    private String invoiceEmail;
}
