# Kế hoạch

Tái sử dụng runtime V5, thêm metadata coverDesign cho đúng năm profile. Hình học giấy bằng SVG/CSS, không thêm thư viện hoặc bitmap. Font hiển thị tự lưu cục bộ, xác minh glyph tiếng Việt trước khi dùng. Tất cả logic phải nằm trong hàm install được serialize vào tài liệu thiệp.

CL39: lớp giấy ảnh nằm trên thân phong thư đỏ, nắp tam giác và các nếp gấp độc lập; mở nắp 320ms, giấy rút lên 620ms, thân trượt xuống rồi bàn giao nội dung.
CL02: bìa xanh hai cánh với đường gấp giữa, tên sáng; hai cánh mang bản in hoàn chỉnh mở sang hai bên, không tự thêm cảnh vật.
CL01: ảnh biển tràn phía trên, phần giấy lam ở chân; ảnh mở rộng vùng nhìn và lớp thông tin rời xuống trước khi bàn giao.
CL16: ảnh cửa vòm và lớp giấy can bán trong; giấy can trượt lên, khung ảnh hiện rõ, sau đó chuyển sang nội dung.
CL23: ảnh polaroid và đai giấy hồng; đai tách sang bên rồi hai cánh bìa gập lần lượt.

Reduced motion: bỏ các chuyển động không gian, mờ dần nhanh và bàn giao focus/cuộn. Giữ cơ chế chống mở lặp và dọn lớp tạm khi phát lại.

Sau review chuy?n ??ng: CL02/CL23 ph?i l? n?i dung th?t ngay sau c?nh ?ang m?; kh?ng gi? n?n m?u ??c ??n cu?i chu?i. Gi? animation n?i dung ch? b?n giao, kh?ng k?ch ho?t autoscroll s?m.
