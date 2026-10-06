package com.pawspath.apitest;

import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.Test;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

import static io.restassured.RestAssured.given;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;

/**
 * VNPay checkout end to end against the real database: checkout → signed IPN / return → plan active.
 * VNPay itself is not called; the test signs callbacks with the fake merchant secret, as VNPay would.
 */
public class P3_PaymentFlowTest extends BaseApiTest {

    private static final long MONTHLY_VND = 149_000;
    private static final long SCHOOL_VND = 50_000_000;

    @Test
    void parentPaysForChild_ipnActivatesPremium() {
        String txnRef = parentCheckout("monthly");

        // Rejected callbacks change nothing
        ipn(signed(callback(txnRef, MONTHLY_VND * 100, "00")).with("vnp_Amount", "100"))
                .then().statusCode(200).body("RspCode", equalTo("97")); // tampered after signing
        ipn(signed(callback(txnRef, 100, "00")))
                .then().statusCode(200).body("RspCode", equalTo("04")); // signed, but wrong amount
        ipn(signed(callback("no-such-order", MONTHLY_VND * 100, "00")))
                .then().statusCode(200).body("RspCode", equalTo("01"));
        assertThat(childPlan()).isEqualTo("FREE");

        // Paid
        Map<String, String> paid = signed(callback(txnRef, MONTHLY_VND * 100, "00"));
        ipn(paid).then().statusCode(200).body("RspCode", equalTo("00"));
        assertThat(childPlan()).isEqualTo("PREMIUM_MONTHLY");

        // VNPay retries the IPN; the browser also comes back with the same signed result
        ipn(paid).then().statusCode(200).body("RspCode", equalTo("02"));
        given().queryParams(paid)
                .when().get("/api/payments/vnpay/return")
                .then().statusCode(200)
                .body("data.status", equalTo("SUCCESS"))
                .body("data.planCode", equalTo("PREMIUM_MONTHLY"));
    }

    @Test
    void cancelledPayment_isRecordedAsFailed_andGrantsNothing() {
        String txnRef = parentCheckout("yearly");

        // 24 = customer cancelled on the VNPay page; the browser returns first, IPN follows
        Map<String, String> cancelled = signed(callback(txnRef, 1_490_000L * 100, "24"));
        given().queryParams(cancelled)
                .when().get("/api/payments/vnpay/return")
                .then().statusCode(200).body("data.status", equalTo("FAILED"));
        ipn(cancelled).then().statusCode(200).body("RspCode", equalTo("02"));

        assertThat(childPlan()).isNotEqualTo("PREMIUM_YEARLY");
    }

    @Test
    void returnWithBadSignature_isRejected() {
        String txnRef = parentCheckout("monthly");

        given().queryParams(signed(callback(txnRef, MONTHLY_VND * 100, "00")).with("vnp_ResponseCode", "00 "))
                .when().get("/api/payments/vnpay/return")
                .then().statusCode(400);
    }

    @Test
    void onlyTheManagingParentCanCheckOut() {
        given().header("Authorization", "Bearer " + SharedState.teacherToken)
                .contentType(ContentType.JSON)
                .body(Map.of("studentId", SharedState.studentId.toString(), "planId", "monthly"))
                .when().post("/api/payments/vnpay/parent-checkout")
                .then().statusCode(403);

        // The free plan is not something you pay for
        given().header("Authorization", "Bearer " + SharedState.parentToken)
                .contentType(ContentType.JSON)
                .body(Map.of("studentId", SharedState.studentId.toString(), "planId", "free"))
                .when().post("/api/payments/vnpay/parent-checkout")
                .then().statusCode(400);
    }

    @Test
    void schoolAdminPaysForSchoolPlan_billingBecomesActive() {
        Response checkout = given().header("Authorization", "Bearer " + SharedState.adminToken)
                .when().post("/api/payments/vnpay/school-checkout");
        checkout.then().statusCode(200)
                .body("data.paymentUrl", containsString("vnp_Amount=" + SCHOOL_VND * 100));
        String txnRef = checkout.jsonPath().getString("data.txnRef");

        ipn(signed(callback(txnRef, SCHOOL_VND * 100, "00")))
                .then().statusCode(200).body("RspCode", equalTo("00"));

        given().header("Authorization", "Bearer " + SharedState.adminToken)
                .when().get("/api/school-admin/dashboard")
                .then().statusCode(200)
                .body("billing.currentPlan", equalTo("SCHOOL"))
                .body("billing.status", equalTo("Active"))
                .body("billing.nextRenewal", not(emptyString()));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String parentCheckout(String planId) {
        Response response = given().header("Authorization", "Bearer " + SharedState.parentToken)
                .contentType(ContentType.JSON)
                .body(Map.of("studentId", SharedState.studentId.toString(), "planId", planId))
                .when().post("/api/payments/vnpay/parent-checkout");
        response.then().statusCode(200)
                .body("data.paymentUrl", startsWith("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?"))
                .body("data.paymentUrl", containsString("vnp_SecureHash="));
        return response.jsonPath().getString("data.txnRef");
    }

    private String childPlan() {
        return given().header("Authorization", "Bearer " + SharedState.parentToken)
                .when().get("/api/users/students")
                .then().statusCode(200)
                .extract().jsonPath()
                .getString("data.find { it.id == '" + SharedState.studentId + "' }.subscriptionCode");
    }

    private static Response ipn(Map<String, String> params) {
        return given().queryParams(params).when().get("/api/payments/vnpay/ipn");
    }

    /** The fields VNPay sends back on IPN and return. */
    private static Map<String, String> callback(String txnRef, long vnpAmount, String responseCode) {
        Map<String, String> p = new HashMap<>();
        p.put("vnp_TmnCode", TEST_VNPAY_TMN_CODE);
        p.put("vnp_TxnRef", txnRef);
        p.put("vnp_Amount", String.valueOf(vnpAmount));
        p.put("vnp_OrderInfo", "Paws Path test order");
        p.put("vnp_BankCode", "NCB");
        p.put("vnp_PayDate", "20261005120000");
        p.put("vnp_TransactionNo", "14" + Math.abs(txnRef.hashCode()));
        p.put("vnp_ResponseCode", responseCode);
        p.put("vnp_TransactionStatus", "00".equals(responseCode) ? "00" : "02");
        return p;
    }

    private static Signed signed(Map<String, String> params) {
        String data = new TreeMap<>(params).entrySet().stream()
                .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.US_ASCII) + "="
                        + URLEncoder.encode(e.getValue(), StandardCharsets.US_ASCII))
                .collect(Collectors.joining("&"));
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(TEST_VNPAY_HASH_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            Signed signed = new Signed(params);
            signed.put("vnp_SecureHash", HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8))));
            return signed;
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    /** Signed callback params; {@link #with} changes a field after signing (tampering). */
    private static class Signed extends HashMap<String, String> {
        Signed(Map<String, String> params) { super(params); }

        Signed with(String name, String value) {
            Signed copy = new Signed(this);
            copy.put(name, value);
            return copy;
        }
    }
}
