package vn.thiepcuoi.guest.dto;

import java.util.List;

public record GuestImportPreview(List<Row> rows, int validCount, int duplicateCount) {
    public record Row(int rowNumber, String guestName, String salutation, String groupName,
                      boolean duplicate, List<String> errors) {}
}
