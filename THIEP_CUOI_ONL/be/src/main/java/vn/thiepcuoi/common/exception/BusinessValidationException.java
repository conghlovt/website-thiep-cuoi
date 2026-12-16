package vn.thiepcuoi.common.exception;

public class BusinessValidationException extends RuntimeException {
    private static final long serialVersionUID = 6800704601659915388L;

    public BusinessValidationException(String message) {
        super(message);
    }
}

