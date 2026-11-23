package vn.thiepcuoi.invitation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record CreateInvitationRequest(
        @NotBlank(message = "Vui lòng chọn mẫu thiệp")
        String templateId,

        @Size(max = 120, message = "Đường dẫn thiệp tối đa 120 ký tự")
        @Pattern(regexp = "^[a-z0-9-]*$", message = "Đường dẫn chỉ được chứa chữ thường, số và dấu gạch ngang")
        String slug,

        @NotBlank(message = "Tên chú rể không được để trống")
        @Size(max = 120, message = "Tên chú rể tối đa 120 ký tự")
        String groomName,

        @NotBlank(message = "Tên cô dâu không được để trống")
        @Size(max = 120, message = "Tên cô dâu tối đa 120 ký tự")
        String brideName,

        @Size(max = 255)
        String groomParents,

        @Size(max = 255)
        String brideParents,

        @NotNull(message = "Vui lòng chọn ngày giờ tổ chức lễ cưới")
        Instant weddingDate,

        @Size(max = 120)
        String lunarDateLabel,

        @NotBlank(message = "Tên địa điểm tổ chức không được để trống")
        @Size(max = 255)
        String venueName,

        @NotBlank(message = "Địa chỉ tổ chức không được để trống")
        @Size(max = 500)
        String venueAddress,

        @Size(max = 500)
        String mapUrl,

        @Size(max = 2000)
        String storyContent,

        @NotBlank(message = "Lời mời không được để trống")
        @Size(max = 1000)
        String invitationMessage,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Mã màu chính không hợp lệ")
        String primaryColor,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Mã màu phụ không hợp lệ")
        String secondaryColor
) {
}

