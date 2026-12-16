package vn.thiepcuoi.common.exception;

public class ResourceNotFoundException extends RuntimeException {
    private static final long serialVersionUID = -887068756853898097L;

    public ResourceNotFoundException(String message) {
        super(message);
    }
}

