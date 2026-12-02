# Finish review — năm bìa cưới

**Disposition: ship (phần thị giác trạng thái đóng).** Không thấy khuyết điểm thị giác cần sửa mã trước khi giao trong phạm vi bìa. Đây không phải xác nhận cho chuyển động hoặc toàn bộ hành vi tương tác.

## brief_match

Đã xem trực tiếp đủ mười ảnh `mobile.png` và `desktop.png` trong `.impeccable/review/traothiep-{cl39,cl02,cl01,cl16,cl23}/`, cùng bốn ảnh tham khảo tại `tmp/traothiep/`. Không dùng các ảnh 390x844.png/1440x900.png cũ.

Năm mẫu có cấu trúc riêng đúng hướng đã chốt: CL39 ảnh trên thân phong thư đỏ; CL02 hai cánh xanh với đường ghép giữa; CL01 ảnh biển và phần chân lam; CL16 ảnh vòm trong giấy ngà; CL23 ảnh có viền polaroid cùng đai hồng. Các tham khảo được chuyển thành cấu trúc và chất giấy riêng, không chép tên hoặc ảnh của mẫu tham khảo. Tên đôi, ngày, khách mời và thao tác mở đều tìm thấy ngay trên bìa.

Cần ghi nhận một khác biệt giữa brief và ảnh: desktop có tỷ lệ gần 3:4, mobile dùng bìa cao theo viewport. Mobile hiện vẫn đủ chỗ cho tên và nút mở, không có chữ tràn. Quy tắc responsive trong `surface.md` nên mô tả rõ ngoại lệ này để tài liệu phản ánh sản phẩm thực tế.

## craft

Ảnh đôi là điểm nhìn chính; khung ảnh không cắt mặt trong cả hai kích thước đã chụp. Chữ tên có cấp bậc rõ, dấu tiếng Việt hiển thị ổn và nút mở nằm trọn trong vùng bìa. Mỗi mẫu giữ màu riêng; CL02 xanh kín và CL23 đai hồng có cơ chế giấy dễ nhận biết ngay khi chưa mở. Bóng mềm trên desktop tạo chiều sâu hợp với vật liệu. Không thấy chồng lấn nội dung hoặc hỏng bố cục ở các ảnh đã xem.

CL16 giữ credit studio trong ảnh nguồn theo phạm vi đã xác định. Phần nội dung gốc xuất hiện dưới bìa ở ảnh toàn trang CL23 không thuộc đánh giá này. Khoảng trắng dài dưới các bìa khác trong ảnh toàn trang không được coi là bằng chứng về lỗi bên trong thiệp.

Ảnh tĩnh không xác minh được cơ chế mở, bàn phím, focus, reduced motion, trạng thái lỗi, vùng chạm DOM hoặc tỷ lệ tương phản bằng số. Các mục đó cần bằng chứng kiểm thử riêng; không suy ra đạt hay lỗi từ review này.

## material_fixes

Không có sửa đổi mã bắt buộc từ bằng chứng thị giác. Trước khi đóng hồ sơ, cập nhật mô tả tỷ lệ mobile trong direction contract; không cần ép bìa mobile về 3:4 khi bố cục hiện tại vẫn đọc tốt.

## keep

- Giữ năm cơ chế giấy và bảng màu riêng, cùng ảnh gốc của mỗi thiệp.
- Giữ bố cục tên, ngày, lời mời và nút mở rõ ràng trong viewport đầu.
- Giữ hình học giấy tiết chế; không thêm trang trí không có trong hướng đã chốt.

Review độc lập theo ảnh render, không sửa source.
