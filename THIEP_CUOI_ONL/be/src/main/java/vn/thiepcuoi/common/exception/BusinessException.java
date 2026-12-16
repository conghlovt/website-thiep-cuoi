package vn.thiepcuoi.common.exception;

public class BusinessException extends RuntimeException {
    private static final long serialVersionUID = -4951054094299587238L;


    public BusinessException(String message) {
        super(message);
    }

    public BusinessException(String message, Throwable cause) {
        super(message, cause);
    }
}

