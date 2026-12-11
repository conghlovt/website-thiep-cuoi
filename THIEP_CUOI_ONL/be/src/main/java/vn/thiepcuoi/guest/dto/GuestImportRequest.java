package vn.thiepcuoi.guest.dto;

import java.util.List;

/** Rows are deliberately validated by the service so preview can return row-level errors. */
public record GuestImportRequest(List<CreateGuestRequest> rows) {}
