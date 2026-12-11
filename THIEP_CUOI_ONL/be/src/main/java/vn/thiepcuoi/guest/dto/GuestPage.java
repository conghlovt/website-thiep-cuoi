package vn.thiepcuoi.guest.dto;

import java.util.List;

/** Stable owner-scoped page; technical page size never limits the package guest total. */
public record GuestPage(List<GuestResponse> items,long total,int page,int size) {}
