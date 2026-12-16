package vn.thiepcuoi.auth.admin;

public final class AdminAuthFailure extends RuntimeException {
    private static final long serialVersionUID = 4011330663063047512L;

    private final int status;
    private final int retryAfter;
    public AdminAuthFailure(int status, String message) { this(status, message, 0); }
    public AdminAuthFailure(int status, String message, int retryAfter) {
        super(message); this.status = status; this.retryAfter = retryAfter;
    }
    public int status() { return status; }
    public int retryAfter() { return retryAfter; }
}
