package vn.thiepcuoi.order.dto;

import vn.thiepcuoi.order.entity.PricingOrderEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record OrderResponse(
        UUID id,
        UUID userId,
        UUID invitationId,
        String planCode,
        BigDecimal amountVnd,
        String paymentStatus,
        String transactionRef,
        String vietQrUrl,
        String bankName,
        String accountNumber,
        String accountHolder,
        String transferContent,
        Instant createdAt,
        Instant expiresAt,
        String orderType,
        String fromPlanCode,
        String currency,
        Integer refundWindowDays,
        boolean manualReview
) {
    public static OrderResponse fromEntity(PricingOrderEntity entity) {
        // A receiver must be configured and verified before payment instructions are enabled.
        // Keep the response contract but never manufacture bank details or a payable QR.
        return new OrderResponse(
                entity.getId(),
                entity.getUserId(),
                entity.getInvitationId(),
                entity.getPlanCode(),
                entity.getAmountVnd(),
                entity.getPaymentStatus(),
                entity.getTransactionRef(),
                null,
                null,
                null,
                null,
                null,
                entity.getCreatedAt(),
                null,
                "PURCHASE",
                null,
                "VND",
                null,
                false
        );
    }
}

