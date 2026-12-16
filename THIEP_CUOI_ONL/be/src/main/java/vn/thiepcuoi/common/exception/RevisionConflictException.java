package vn.thiepcuoi.common.exception;

public class RevisionConflictException extends RuntimeException {
    private static final long serialVersionUID = -6753614114785298773L;

    public RevisionConflictException() {
        super("Thiệp đã được cập nhật ở phiên khác. Hãy tải bản mới hoặc giữ bản đang sửa thành bản sao.");
    }
}
