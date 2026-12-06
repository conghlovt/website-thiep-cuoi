package vn.thiepcuoi.template;

import java.util.Locale;

/** Lovea is the product brand; prior source names remain read aliases for saved data. */
public final class TemplateBrand {
    public static final String SOURCE = "LOVEA";

    private TemplateBrand() {}

    public static String canonicalSource(String source) {
        if (source == null || source.isBlank()) return SOURCE;
        String value = source.strip();
        return switch (value.toUpperCase(Locale.ROOT)) {
            case "LOVEA", "CINELOVE", "CHUNGDOI" -> SOURCE;
            default -> value;
        };
    }
}
