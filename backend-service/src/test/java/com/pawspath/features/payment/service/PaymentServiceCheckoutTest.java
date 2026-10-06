package com.pawspath.features.payment.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.payment.dto.PaymentDtos.CheckoutResponse;
import com.pawspath.features.payment.dto.PaymentDtos.ParentCheckoutRequest;
import com.pawspath.features.payment.entity.PaymentTransaction;
import com.pawspath.features.payment.repository.PaymentTransactionRepository;
import com.pawspath.features.school.common.repository.SchoolRepository;
import com.pawspath.features.subscription.entity.Plan;
import com.pawspath.features.subscription.service.SubscriptionService;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Who may start a parent checkout for a child. */
@ExtendWith(MockitoExtension.class)
class PaymentServiceCheckoutTest {

    @Mock private PaymentTransactionRepository transactionRepository;
    @Mock private SubscriptionService subscriptionService;
    @Mock private UserRepository userRepository;
    @Mock private SchoolRepository schoolRepository;
    @Mock private ParentStudentLinkRepository linkRepository;

    private PaymentService service;
    private final UUID parentId = UUID.randomUUID();
    private User student;

    @BeforeEach
    void setUp() {
        VnPayClient vnPay = new VnPayClient("TESTTMN1", VnPayClientTest.SECRET,
                VnPayClientTest.PAY_URL, VnPayClientTest.RETURN_URL, 15);
        service = new PaymentService(vnPay, transactionRepository, subscriptionService, userRepository,
                schoolRepository, linkRepository, new ObjectMapper());

        student = new User();
        student.setId(UUID.randomUUID());
        student.setRole(User.Role.STUDENT);
        when(userRepository.findById(student.getId())).thenReturn(Optional.of(student));
    }

    @Test
    void parentWhoCreatedTheChild_canCheckOut() {
        student.setManagedByType("PARENT");
        student.setManagedById(parentId);
        stubPlanAndSave();

        CheckoutResponse response = checkout();

        assertThat(response.paymentUrl()).contains("vnp_TxnRef=" + response.txnRef());
    }

    @Test
    void parentLinkedToSchoolCreatedChild_canCheckOut() {
        student.setManagedByType("SCHOOL");
        student.setManagedById(UUID.randomUUID());
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, student.getId(), "ACTIVE")).thenReturn(true);
        stubPlanAndSave();

        assertThat(checkout().paymentUrl()).contains("vnp_Amount=14900000");
    }

    @Test
    void unrelatedParent_isForbidden_andNoTransactionIsCreated() {
        student.setManagedByType("SCHOOL");
        student.setManagedById(UUID.randomUUID());
        when(linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, student.getId(), "ACTIVE")).thenReturn(false);

        assertThatThrownBy(this::checkout)
                .isInstanceOfSatisfying(AppException.class,
                        e -> assertThat(e.getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
        verify(transactionRepository, never()).save(any());
    }

    private CheckoutResponse checkout() {
        return service.createParentCheckout(parentId, new ParentCheckoutRequest(student.getId(), "monthly"), "127.0.0.1");
    }

    private void stubPlanAndSave() {
        Plan plan = Plan.builder().id(UUID.randomUUID()).code("PREMIUM_MONTHLY").targetAudience("PERSONAL")
                .name("Premium Tháng").price(new BigDecimal("149000.00")).billingCycle("MONTHLY").build();
        when(subscriptionService.resolvePurchasablePlan("monthly", "PERSONAL")).thenReturn(plan);
        when(transactionRepository.save(any(PaymentTransaction.class))).thenAnswer(inv -> inv.getArgument(0));
    }
}
