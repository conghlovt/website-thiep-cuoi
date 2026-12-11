package vn.thiepcuoi.guest.dto;

import jakarta.validation.constraints.NotNull;

public record GuestSentRequest(@NotNull(message = "Chọn trạng thái đã gửi hoặc chưa gửi") Boolean sent) {}
