package com.pawspath.features.payment.service;

import com.pawspath.common.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

/**
 * VNPay payment API v2.1.0: builds the signed redirect URL and verifies the signed
 * parameters VNPay sends back (IPN and return URL).
 *
 * <p>Signing: all vnp_* fields sorted by name, joined as {@code name=URLEncode(value)} with '&',
 * then HMAC-SHA512 with the merchant hash secret, hex encoded.</p>
 */
@Component
public class VnPayClient {

    private static final String VERSION = "2.1.0";
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNP_DATE = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final String tmnCode;
    private final String hashSecret;
    private final String payUrl;
    private final String returnUrl;
    private final int expireMinutes;

    public VnPayClient(
            @Value("${vnpay.tmn-code:}") String tmnCode,
            @Value("${vnpay.hash-secret:}") String hashSecret,
            @Value("${vnpay.pay-url}") String payUrl,
            @Value("${vnpay.return-url}") String returnUrl,
            @Value("${vnpay.expire-minutes:15}") int expireMinutes) {
        this.tmnCode = tmnCode;
        this.hashSecret = hashSecret;
        this.payUrl = payUrl;
        this.returnUrl = returnUrl;
        this.expireMinutes = expireMinutes;
    }

    private boolean isConfigured() {
        return !tmnCode.isBlank() && !hashSecret.isBlank();
    }

    /**
     * @param amountVnd whole VND; VNPay expects the amount multiplied by 100
     * @param orderInfo ASCII text shown on the VNPay page (no Vietnamese accents)
     */
    public String buildPaymentUrl(String txnRef, long amountVnd, String orderInfo, String clientIp) {
        requireConfigured();
        ZonedDateTime now = ZonedDateTime.now(VN_ZONE);

        Map<String, String> params = new TreeMap<>();
        params.put("vnp_Version", VERSION);
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", tmnCode);
        params.put("vnp_Amount", String.valueOf(amountVnd * 100));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", orderInfo);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", returnUrl);
        params.put("vnp_IpAddr", clientIp);
        params.put("vnp_CreateDate", now.format(VNP_DATE));
        params.put("vnp_ExpireDate", now.plusMinutes(expireMinutes).format(VNP_DATE));

        String query = encode(params);
        return payUrl + "?" + query + "&vnp_SecureHash=" + hmacSha512(query);
    }

    /** True if {@code vnp_SecureHash} matches the other vnp_* fields. */
    public boolean verify(Map<String, String> params) {
        requireConfigured();
        String received = params.get("vnp_SecureHash");
        if (received == null || received.isBlank()) return false;

        Map<String, String> signed = new TreeMap<>();
        params.forEach((name, value) -> {
            if (name.startsWith("vnp_") && !name.equals("vnp_SecureHash") && !name.equals("vnp_SecureHashType")
                    && value != null && !value.isEmpty()) {
                signed.put(name, value);
            }
        });
        String expected = hmacSha512(encode(signed));
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.US_ASCII),
                received.toLowerCase().getBytes(StandardCharsets.US_ASCII));
    }

    /** Throws 503 when the merchant code or hash secret is missing. */
    public void requireConfigured() {
        if (!isConfigured()) {
            throw new AppException(HttpStatus.SERVICE_UNAVAILABLE, "PAYMENT_NOT_CONFIGURED",
                    "Thanh toán VNPay chưa được cấu hình (VNPAY_TMN_CODE, VNPAY_HASH_SECRET)");
        }
    }

    private static String encode(Map<String, String> sorted) {
        return sorted.entrySet().stream()
                .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.US_ASCII) + "="
                        + URLEncoder.encode(e.getValue(), StandardCharsets.US_ASCII))
                .collect(Collectors.joining("&"));
    }

    private String hmacSha512(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(hashSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Cannot compute VNPay signature", e);
        }
    }
}
