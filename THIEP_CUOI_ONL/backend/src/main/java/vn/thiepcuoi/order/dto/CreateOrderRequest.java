package vn.thiepcuoi.order.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public record CreateOrderRequest(
        @NotBlank(message = "Mã gói dịch vụ không được để trống")
        String planCode,

        UUID invitationId
) {}

