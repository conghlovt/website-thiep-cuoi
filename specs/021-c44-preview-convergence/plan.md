# Plan

1. **Runtime dùng chung (`archivedTemplateRepairs.ts`, `sourceOpening.ts`, `sourceTemplateRuntime.ts`, `templateDomSync.ts`, `CineLoveFeedPreview.tsx`, `TemplateCardLivePreview.tsx`)**:
   - Tổng quát hóa nhận diện cover phong bì + chữ "Chạm để mở thiệp" (gồm `uNAvnXCWU6` của C44, `Q0QXN8NnYV` của C42 và các mẫu tương tự) để giữ đóng/ổn định khi idle, click/Enter mở phong bì và ẩn dòng hướng dẫn khi mở.
   - Kích hoạt `props.hyperlink` cho các nút CTA (như `RYMiya0E69` "Xem đường đi" của C44 và các mẫu Google Maps khác) thành thẻ `<a>` mở tab mới an toàn, lọc URL `cinelove.me` giả.
   - Bổ sung fallback lỗi khi iframe chi tiết thiếu scroll root hoặc lỗi tải, và dừng media rõ ràng khi đóng `CineLoveFeedPreview`.
2. **Sửa ảnh sạch cục bộ cho C44 (`repaired/` + `build-clean-image-manifest.py` + `templateImagePolicy.json`)**:
   - Dùng `image-generator` sửa sạch 4 ảnh C44 còn vệt mờ/viền chữ, chỉ ghép cục bộ trong mask nhỏ ngoài khuôn mặt (`outsideRegionExact = true`), xuất lossless WebP vào `repaired/`, kiểm tra checksum và dựng lại manifest + crop SVG + 188 cấu hình.
3. **Kiểm tra & dọn dẹp**:
   - Chạy bộ test CDP Chrome thật (desktop `1280` & mobile `390`) cho C44 (bìa, mở thiệp, INVITATION, link Google Maps, lịch, ảnh sạch, RSVP, detail preview, nhạc, floating wishes, demo guard) cùng hồi quy C42, hover catalog, Video demo, lint và build production. Tắt toàn bộ tiến trình kiểm thử sau nghiệm thu.
