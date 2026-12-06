# Yêu cầu Editor V2

Nguồn đầy đủ: [request.vi.md](request.vi.md). Đặc tả thực thi: [spec.md](spec.md). Toàn bộ AC001–020 và TC001–026 trong yêu cầu gốc vẫn thuộc phạm vi; không rút gọn thành một đợt làm đẹp giao diện.

Ưu tiên: an toàn dữ liệu → thiết kế mẫu gốc → chính xác dữ liệu → dễ sử dụng → hiệu năng → mở rộng. Giữ cả thay đổi112/113 chưa commit, 157 mẫu cưới đang hoạt động và luồng email/Google hiện có. Không khôi phục Facebook đã được người dùng yêu cầu bỏ. Không push/deploy production trong đợt này.

Phần đã triển khai phải có bằng chứng riêng. Trích xuất157 manifest không đồng nghĩa đã qua kiểm thử sáu trạng thái của157 mẫu. Giả lập kích thước điện thoại không thay thế Safari iOS hoặc thiết bị Android thật.
