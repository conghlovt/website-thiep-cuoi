package vn.thiepcuoi.invitation.service;

/** Read old saved documents while new clients write the Lovea engine identifier. */
public final class CanvasDocumentEngine {
    public static final String CURRENT = "LOVEA_CANVAS_V1";
    private static final String LEGACY = "CINELOVE_CANVAS_V1";

    private CanvasDocumentEngine() {}

    public static boolean isSupported(String engine) {
        return CURRENT.equals(engine) || LEGACY.equals(engine);
    }
}
