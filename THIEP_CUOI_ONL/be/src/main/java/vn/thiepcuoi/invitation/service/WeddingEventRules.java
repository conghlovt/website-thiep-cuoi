package vn.thiepcuoi.invitation.service;

import tools.jackson.databind.JsonNode;
import vn.thiepcuoi.common.exception.BusinessValidationException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

/** Shared event rules for publication and the frozen public RSVP policy. */
public final class WeddingEventRules {
    private static final Pattern TIME = Pattern.compile("([01][0-9]|2[0-3]):[0-5][0-9]");

    private WeddingEventRules() {}

    public static boolean isHidden(JsonNode event) {
        return event.path("isVisible").isBoolean() && !event.path("isVisible").asBoolean();
    }

    public static Set<String> eventIds(JsonNode events) {
        Set<String> ids = new HashSet<>();
        for (var event : events) {
            String id = event.path("id").asString();
            if (id.isBlank() || !ids.add(id)) {
                throw new BusinessValidationException("Mã sự kiện bị thiếu hoặc trùng nhau.");
            }
        }
        return ids;
    }

    public static Set<String> hiddenIds(JsonNode events) {
        Set<String> ids = new HashSet<>();
        for (var event : events) {
            if (isHidden(event)) ids.add(event.path("id").asString());
        }
        return ids;
    }

    public static boolean hasVisibleEvent(JsonNode events, String eventId) {
        for (var event : events) {
            if (eventId.equals(event.path("id").asString()) && !isHidden(event)) return true;
        }
        return false;
    }

    public static boolean isHiddenBinding(JsonNode node, Set<String> hiddenIds) {
        String eventId = node.path("eventId").asString();
        return !node.path("binding").isNull() && !eventId.isBlank() && hiddenIds.contains(eventId);
    }

    public static void validatePublication(JsonNode events, ZoneId mainZone) {
        for (var event : events) {
            validateMetadata(event);
            // Hidden, unfinished events remain recoverable without exposing them to guests.
            if (isHidden(event)) continue;

            LocalDate date = LocalDate.parse(event.path("date").asString());
            if (event.path("title").asString().isBlank()) {
                throw new BusinessValidationException("Sự kiện cần có tên.");
            }
            String time = event.path("time").asString();
            if (!TIME.matcher(time).matches()) {
                throw new BusinessValidationException("Giờ sự kiện chưa hợp lệ.");
            }
            ZoneId zone = ZoneId.of(event.path("timezone").asString(mainZone.getId()));
            LocalDateTime start = LocalDateTime.of(date, LocalTime.parse(time));
            requireUnambiguousTime(start, zone, "Giờ sự kiện bị trùng hoặc khuyết khi đổi giờ mùa. Hãy chọn giờ khác.");
            validateEndTime(event.path("endTime").asString(), start, zone);
        }
    }

    private static void validateMetadata(JsonNode event) {
        if (event.hasNonNull("isVisible") && !event.path("isVisible").isBoolean()) {
            throw new BusinessValidationException("Trạng thái hiển thị sự kiện chưa hợp lệ.");
        }
        var order = event.path("displayOrder");
        if (event.hasNonNull("displayOrder") && (!order.isIntegralNumber() || order.asLong() < 0 || order.asLong() > 100000)) {
            throw new BusinessValidationException("Thứ tự sự kiện chưa hợp lệ.");
        }
        if (event.path("eventType").asString().length() > 120 || event.path("description").asString().length() > 2000) {
            throw new BusinessValidationException("Loại hoặc mô tả sự kiện vượt giới hạn.");
        }
    }

    private static void validateEndTime(String value, LocalDateTime start, ZoneId zone) {
        if (value.isBlank()) return;
        if (!TIME.matcher(value).matches()) {
            throw new BusinessValidationException("Giờ kết thúc sự kiện chưa hợp lệ.");
        }
        LocalTime time = LocalTime.parse(value);
        if (time.equals(start.toLocalTime())) {
            throw new BusinessValidationException("Giờ kết thúc không được trùng giờ bắt đầu.");
        }
        LocalDate date = time.isBefore(start.toLocalTime()) ? start.toLocalDate().plusDays(1) : start.toLocalDate();
        LocalDateTime end = LocalDateTime.of(date, time);
        requireUnambiguousTime(end, zone, "Giờ kết thúc bị trùng hoặc khuyết khi đổi giờ mùa. Hãy chọn giờ khác.");
        if (!end.atZone(zone).toInstant().isAfter(start.atZone(zone).toInstant())) {
            throw new BusinessValidationException("Giờ kết thúc phải sau giờ bắt đầu.");
        }
    }

    private static void requireUnambiguousTime(LocalDateTime local, ZoneId zone, String message) {
        if (zone.getRules().getValidOffsets(local).size() != 1) {
            throw new BusinessValidationException(message);
        }
    }
}
