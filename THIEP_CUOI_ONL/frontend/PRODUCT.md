# Lovea — public frontend

Phạm vi: website giới thiệu và trải nghiệm thiệp cưới trong ứng dụng `frontend`; không áp dụng cho `frontend-admin`. Ngày ghi nhận: 03/12/2026. Tên Lovea do người dùng xác định cho trang giới thiệu; bản FE đang chạy vẫn hiển thị CineLove.

## Platform

Web, React + TypeScript + Vite, dùng thanh điều hướng và bộ định tuyến hiện có. Khách truy cập từ máy tính hoặc điện thoại, thường qua một đường dẫn chia sẻ.

## Users

Cặp đôi đang chuẩn bị cưới, muốn xem mẫu trước khi lựa chọn, cá nhân hóa nội dung và gửi thiệp cho khách. Người dùng có thể chưa quen công cụ thiết kế và cần nhìn thấy kết quả thật trước khi quyết định.

## Product Purpose

Giúp người dùng khám phá mẫu thiệp cưới, chỉnh sửa thiệp, xem trước và chia sẻ kết quả. Trang chủ thuyết phục bằng sản phẩm có thật, sau đó đưa khách vào kho mẫu hiện có.

## Product Truth

- Logo hiện tại đã dẫn về `/`; tên, logo và nội dung công khai vẫn là CineLove.
- Kho đang có 157 mẫu cưới; số này phải lấy từ danh mục, không giữ cứng trong nội dung quảng cáo.
- Giá cấu hình hiện tại: Free 0đ, Basic 199.000đ, Premium 299.000đ. Đây là dữ liệu cấu hình được đọc ngày 03/12/2026, không phải xác nhận giao dịch đang vận hành.
- Các luồng lựa chọn mẫu, bản nháp, editor và preview đã có mã nguồn. Hiệu quả backend, số khách, số thiệp đã tạo và mức đánh giá chưa được kiểm chứng trong đợt này.
- Tài nguyên/cấu trúc di sản dùng tên CineLove không phải là lý do tự đổi tên dữ liệu hay đường dẫn mẫu.

## Brand Commitments

Theo ảnh người dùng cung cấp: màu kem ấm, đỏ rượu vang, serif có dấu tiếng Việt đẹp, chất liệu giấy/vải và hoa cưới tiết chế. Chứng minh giá trị bằng ảnh thiệp và editor thật. Không dùng chữ AI trong màn hình mockup, số liệu giả hoặc nút phát không có nội dung.

## Scope of Current Work

Chỉ phân tích và tài liệu. Định hướng tại `DESIGN.md` là đề xuất cho lần triển khai sau. Đặc tả, nguồn bằng chứng và kế hoạch media nằm tại `../../specs/085-lovea-introduction/`.
