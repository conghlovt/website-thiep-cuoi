package vn.thiepcuoi.guest.dto;

import java.util.List;

public record GuestImportResult(List<GuestResponse> created, int skippedCount) {}
