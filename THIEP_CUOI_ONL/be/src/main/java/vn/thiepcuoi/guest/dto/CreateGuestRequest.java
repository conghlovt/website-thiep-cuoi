package vn.thiepcuoi.guest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateGuestRequest(
        @NotBlank(message = "Tên khách mời không được để trống")
        @Size(max = 150, message = "Tên khách mời tối đa 150 ký tự")
        String guestName,

        @Size(max = 80, message = "Danh xưng tối đa 80 ký tự")
        String salutation,

        @Size(max = 100, message = "Tên nhóm tối đa 100 ký tự")
        String groupName
) {}

