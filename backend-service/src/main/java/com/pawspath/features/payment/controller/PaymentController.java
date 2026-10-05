package com.pawspath.features.payment.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.security.CurrentUser;
import com.pawspath.features.payment.dto.PaymentDtos.CheckoutResponse;
import com.pawspath.features.payment.dto.PaymentDtos.IpnResponse;
import com.pawspath.features.payment.dto.PaymentDtos.ParentCheckoutRequest;
import com.pawspath.features.payment.dto.PaymentDtos.PaymentResult;
import com.pawspath.features.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments/vnpay")
@Tag(name = "Payment", description = "Thanh toán gói cước qua VNPay")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Phụ huynh tạo thanh toán VNPay cho gói của con. Trả URL để chuyển hướng.")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasRole('PARENT')")
    @PostMapping("/parent-checkout")
    public ResponseEntity<ApiResponse<CheckoutResponse>> parentCheckout(
            @Valid @RequestBody ParentCheckoutRequest request,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok(
                paymentService.createParentCheckout(CurrentUser.id(principal), request, clientIp(http))));
    }

    @Operation(summary = "School admin tạo thanh toán VNPay cho gói trường. Trả URL để chuyển hướng.")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasRole('SCHOOL_ADMIN')")
    @PostMapping("/school-checkout")
    public ResponseEntity<ApiResponse<CheckoutResponse>> schoolCheckout(
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok(
                paymentService.createSchoolCheckout(CurrentUser.id(principal), clientIp(http))));
    }

    /**
     * VNPay server-to-server callback (IPN). Public: authenticity comes from vnp_SecureHash.
     * VNPay expects HTTP 200 with {RspCode, Message}; any other reply makes it retry.
     */
    @Operation(summary = "VNPay IPN callback (gọi bởi VNPay, không phải trình duyệt)")
    @SecurityRequirements
    @GetMapping("/ipn")
    public IpnResponse ipn(@RequestParam Map<String, String> params) {
        try {
            PaymentService.Confirmation confirmation = paymentService.confirm(params);
            return switch (confirmation.outcome()) {
                case CONFIRMED -> new IpnResponse("00", "Confirm Success");
                case ALREADY_CONFIRMED -> new IpnResponse("02", "Order already confirmed");
                case NOT_FOUND -> new IpnResponse("01", "Order not found");
                case INVALID_AMOUNT -> new IpnResponse("04", "Invalid amount");
                case INVALID_SIGNATURE -> new IpnResponse("97", "Invalid signature");
            };
        } catch (Exception e) {
            log.error("VNPay IPN failed for {}", params.get("vnp_TxnRef"), e);
            return new IpnResponse("99", "Unknown error");
        }
    }

    /** The browser lands on the frontend result page, which forwards VNPay's signed query here. */
    @Operation(summary = "Xác minh kết quả VNPay trả về trình duyệt (vnp_* query)")
    @SecurityRequirements
    @GetMapping("/return")
    public ResponseEntity<ApiResponse<PaymentResult>> paymentReturn(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.handleReturn(params)));
    }

    /** VNPay requires the payer's IP; behind the nginx proxy it is the first X-Forwarded-For entry. */
    private static String clientIp(HttpServletRequest http) {
        String forwarded = http.getHeader("X-Forwarded-For");
        if (StringUtils.hasText(forwarded)) {
            return forwarded.split(",")[0].trim();
        }
        return http.getRemoteAddr();
    }
}
