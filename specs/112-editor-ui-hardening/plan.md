# Kế hoạch sửa lỗi

1. Dùng Graphify xác định `CineLoveEditorPage`, `EditorPanel`, `EditorModal`, `EditorToolbar`, `useEditorViewport`; đối chiếu mã hiện tại và render thật. Đọc PRODUCT/DESIGN của `fe/web` và DESIGN riêng của editor vì PRODUCT ở gốc mô tả admin.
2. Impeccable audit/Operate/harden/polish: hai lượt audit độc lập về responsive và accessibility, root tổng hợp và sửa. Đối chiếu spec108 để không lặp các lỗi đã xử lý.
3. Sửa nguyên nhân overflow tại positioned ancestor của file input ẩn. Tách chọn node khi nhập liệu khỏi hành động mở inspector. Các liên kết checklist chuyển bảng đúng trên mobile.
4. Chuẩn hóa vùng bấm và selected semantics tại shell, thích ứng các nhóm giờ/QR/demo; giữ CSS nằm ngoài iframe.
5. Thêm loading recovery theo phiên tải và toast manual popover; giữ trạng thái lưu và dữ liệu nguyên vẹn. Clipboard có xác nhận promise và nhánh lỗi.
6. Kiểm tra Chrome/Edge bằng CDP, tương tác bàn phím/chạm tổng hợp, AX tree, các kích thước màn hình; build/lint, diff và cập nhật Graphify.

## Hợp đồng kỹ thuật

- Chỉ retry thay khóa iframe. ResizeObserver và vị trí canvas tiếp tục dùng hệ tọa độ500px.
- Các bảng compact vẫn dùng native dialog; toast không nhận focus và không chặn pointer.
- Tải chậm8s, timeout20s có cleanup khi đổi nguồn/đóng modal/retry. Phản hồi load thành công thật xóa trạng thái lỗi.
- Không thêm thư viện hoặc thay backend, auth, luồng xuất bản thực.
