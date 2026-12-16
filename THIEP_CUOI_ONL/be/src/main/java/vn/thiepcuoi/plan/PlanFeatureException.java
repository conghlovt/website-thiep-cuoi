package vn.thiepcuoi.plan;

public final class PlanFeatureException extends RuntimeException {
    private static final long serialVersionUID = -5900183116102601485L;

    private final int status;
    private final String code;
    public PlanFeatureException(int status,String code,String message) { super(message);this.status=status;this.code=code; }
    public int status() {return status;}
    public String code() {return code;}
}
