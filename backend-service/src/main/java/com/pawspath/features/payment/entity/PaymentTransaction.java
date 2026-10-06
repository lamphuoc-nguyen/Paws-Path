package com.pawspath.features.payment.entity;

import com.pawspath.features.subscription.entity.Plan;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/** One checkout attempt (V4 + V46). PENDING until VNPay confirms it via IPN or the signed return URL. */
@Entity
@Table(name = "payment_transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentTransaction {

    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_SUCCESS = "SUCCESS";
    public static final String STATUS_FAILED = "FAILED";
    public static final String METHOD_VNPAY = "VNPAY";

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "txn_ref", nullable = false, length = 64, unique = true)
    private String txnRef;

    /** Set when the payment succeeds and the subscription is created. */
    @Column(name = "subscription_id")
    private UUID subscriptionId;

    /** Student id (owner_type USER) or school id (owner_type SCHOOL). */
    @Column(name = "owner_id", nullable = false)
    private UUID ownerId;

    @Column(name = "owner_type", nullable = false, length = 10)
    private String ownerType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plan_id", nullable = false)
    private Plan plan;

    @Column(name = "payer_id", nullable = false)
    private UUID payerId;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 5)
    @Builder.Default
    private String currency = "VND";

    @Column(name = "payment_method", length = 20)
    @Builder.Default
    private String paymentMethod = METHOD_VNPAY;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = STATUS_PENDING;

    /** vnp_TransactionNo, for reconciliation with VNPay. */
    @Column(name = "gateway_transaction_id")
    private String gatewayTransactionId;

    /** The signed vnp_* parameters VNPay sent back (audit). */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "gateway_response", columnDefinition = "jsonb")
    private String gatewayResponse;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
}
