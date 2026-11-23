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
        Instant createdAt
) {
    public static OrderResponse fromEntity(PricingOrderEntity entity) {
        String bankCode = "MB"; // MBBank hoặc ngân hàng hỗ trợ VietQR
        String accountNo = "0988888888";
        String accountHolder = "CONG TY TNHH THIEP CUOI ONLINE";
        String transferContent = entity.getTransactionRef();
        String vietQrUrl = String.format(
                "https://img.vietqr.io/image/%s-%s-compact2.png?amount=%s&addInfo=%s&accountName=%s",
                bankCode,
                accountNo,
                entity.getAmountVnd().toPlainString(),
                transferContent,
                accountHolder.replace(" ", "%20")
        );

        return new OrderResponse(
                entity.getId(),
                entity.getUserId(),
                entity.getInvitationId(),
                entity.getPlanCode(),
                entity.getAmountVnd(),
                entity.getPaymentStatus(),
                entity.getTransactionRef(),
                vietQrUrl,
                "MBBank (Ngân hàng Quân Đội)",
                accountNo,
                accountHolder,
                transferContent,
                entity.getCreatedAt()
        );
    }
}

