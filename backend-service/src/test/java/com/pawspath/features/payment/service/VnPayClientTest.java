package com.pawspath.features.payment.service;

import com.pawspath.common.exception.AppException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class VnPayClientTest {

    static final String SECRET = "TESTSECRETKEY0123456789ABCDEFGHIJ";
    static final String PAY_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
    static final String RETURN_URL = "http://localhost:5173/payment/result";

    private final VnPayClient client = new VnPayClient("TESTTMN1", SECRET, PAY_URL, RETURN_URL, 15);

    /** Signed independently with Python hmac/sha512 over quote_plus-encoded, name-sorted fields. */
    @Test
    void verify_acceptsReferenceSignature() {
        Map<String, String> params = referenceParams();
        params.put("vnp_SecureHash", "659440d118766f5394b0dd738011ee5ef180f04a86c1578b782ef111e688d7b9"
                + "622abb33bade5fab20b38ff95efd7456cff51ba924c728a5f38b77f254f4c527");
        params.put("vnp_SecureHashType", "HmacSHA512"); // not part of the signed data

        assertThat(client.verify(params)).isTrue();
    }

    @Test
    void verify_rejectsTamperedAmount() {
        Map<String, String> params = referenceParams();
        params.put("vnp_SecureHash", "659440d118766f5394b0dd738011ee5ef180f04a86c1578b782ef111e688d7b9"
                + "622abb33bade5fab20b38ff95efd7456cff51ba924c728a5f38b77f254f4c527");
        params.put("vnp_Amount", "100");

        assertThat(client.verify(params)).isFalse();
    }

    @Test
    void verify_rejectsMissingSignature() {
        assertThat(client.verify(referenceParams())).isFalse();
    }

    @Test
    void verify_rejectsSignatureMadeWithAnotherSecret() {
        VnPayClient other = new VnPayClient("TESTTMN1", "ANOTHERSECRET0123456789ABCDEFGHIJ", PAY_URL, RETURN_URL, 15);
        Map<String, String> signedByOther = queryOf(other.buildPaymentUrl("ref1", 149000, "Paws Path", "127.0.0.1"));

        assertThat(client.verify(signedByOther)).isFalse();
    }

    @Test
    void buildPaymentUrl_isSignedAndCarriesTheOrder() {
        String url = client.buildPaymentUrl("abcd1234ef", 149000, "Paws Path PREMIUM_MONTHLY abcd1234", "10.0.0.1");

        assertThat(url).startsWith(PAY_URL + "?");
        Map<String, String> query = queryOf(url);
        assertThat(query)
                .containsEntry("vnp_Version", "2.1.0")
                .containsEntry("vnp_Command", "pay")
                .containsEntry("vnp_TmnCode", "TESTTMN1")
                .containsEntry("vnp_Amount", "14900000") // VND × 100
                .containsEntry("vnp_CurrCode", "VND")
                .containsEntry("vnp_TxnRef", "abcd1234ef")
                .containsEntry("vnp_OrderInfo", "Paws Path PREMIUM_MONTHLY abcd1234")
                .containsEntry("vnp_ReturnUrl", RETURN_URL)
                .containsEntry("vnp_IpAddr", "10.0.0.1")
                .containsKeys("vnp_CreateDate", "vnp_ExpireDate", "vnp_SecureHash");
        // The URL we build must pass our own verification (same algorithm VNPay uses)
        assertThat(client.verify(query)).isTrue();
    }

    @Test
    void notConfigured_returns503() {
        VnPayClient unconfigured = new VnPayClient("", "", PAY_URL, RETURN_URL, 15);

        assertThatThrownBy(unconfigured::requireConfigured)
                .isInstanceOfSatisfying(AppException.class,
                        e -> assertThat(e.getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
        assertThatThrownBy(() -> unconfigured.verify(referenceParams())).isInstanceOf(AppException.class);
    }

    private static Map<String, String> referenceParams() {
        Map<String, String> params = new HashMap<>();
        params.put("vnp_Amount", "14900000");
        params.put("vnp_BankCode", "NCB");
        params.put("vnp_OrderInfo", "Paws Path PREMIUM_MONTHLY abcd1234");
        params.put("vnp_PayDate", "20261005120000");
        params.put("vnp_ResponseCode", "00");
        params.put("vnp_TmnCode", "TESTTMN1");
        params.put("vnp_TransactionNo", "14123456");
        params.put("vnp_TransactionStatus", "00");
        params.put("vnp_TxnRef", "abcd1234ef");
        return params;
    }

    static Map<String, String> queryOf(String url) {
        Map<String, String> query = new LinkedHashMap<>();
        for (String pair : URI.create(url).getRawQuery().split("&")) {
            String[] kv = pair.split("=", 2);
            query.put(URLDecoder.decode(kv[0], StandardCharsets.US_ASCII),
                    URLDecoder.decode(kv[1], StandardCharsets.US_ASCII));
        }
        return query;
    }
}
