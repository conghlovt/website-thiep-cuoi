# Thiết kế lại năm bìa thiệp theo tham khảo Trao Thiệp

Phạm vi: CL39, CL02, CL01, CL16, CL23. Giữ nội dung thiệp, nguồn tên/ngày/ảnh, backend và các mẫu khác. Dùng registry editorialEntryProfiles hiện có; một lớp mở thiệp, không thêm màn intro thứ hai.

Nguồn tham khảo đã xem trực tiếp trên trình duyệt: https://traothiep.vn/mau-thiep/thiep-cuoi; TC06, TC02, TC03, TC12, TC14, TC13. Ảnh trước/mở được lưu dưới tmp/traothiep. Chỉ học cấu trúc và chuyển động; không tải tài nguyên của Trao Thiệp vào sản phẩm.

Nghiệm thu: năm bố cục có khác biệt thật, chuyển động theo cấu trúc giấy; tên/ngày/khách là DOM động. Mở bằng click hoặc bàn phím một lần; nội dung sau mở hiển thị và cuộn được; phát lại không nhân lớp; hỗ trợ reduced motion. Kiểm tra 360×800, 390×844, 1440×900, 844×390; dữ liệu dài, tải ảnh lỗi, cập nhật tên/ngày/ảnh qua cầu nối, build và ảnh render.
