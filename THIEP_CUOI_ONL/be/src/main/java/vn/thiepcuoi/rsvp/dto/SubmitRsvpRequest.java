package vn.thiepcuoi.rsvp.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record SubmitRsvpRequest(
        @NotNull(message = "Thiếu mã định danh thiệp cưới")
        UUID invitationId,

        UUID guestId,

        @NotBlank(message = "Vui lòng nhập tên của bạn")
        @Size(max = 150, message = "Tên khách mời tối đa 150 ký tự")
        String respondentName,

        @NotBlank(message = "Vui lòng chọn trạng thái tham dự")
        @Pattern(regexp = "^(ATTENDING|DECLINED|NONE)$", message = "Trạng thái tham dự không hợp lệ")
        String attendanceStatus,

        @Min(value = 0, message = "Số người tham dự không được âm")
        @Max(value = 10, message = "Số người đi cùng tối đa là 10")
        int attendeeCount,

        Boolean needsShuttle,

        @Size(max = 255, message = "Ghi chú ăn chay / dị ứng tối đa 255 ký tự")
        String dietaryNote,

        @Size(max = 1000, message = "Lời chúc tối đa 1000 ký tự")
        String wishMessage,

        @Size(max = 200, message = "Tên bài hát yêu cầu tối đa 200 ký tự")
        String songRequest,
        @Size(max = 80) String guestToken,
        @Size(max = 80) String eventId,
        Boolean wishOnly
) {
    public SubmitRsvpRequest { wishOnly = Boolean.TRUE.equals(wishOnly); needsShuttle = Boolean.TRUE.equals(needsShuttle); }
}

