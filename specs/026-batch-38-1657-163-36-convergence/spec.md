# Đặc tả Hoàn thiện Loạt Mẫu 38, 165/157 (1657), 163, 36 (`026-batch-38-1657-163-36-convergence`)

**Mã tính năng**: `026-batch-38-1657-163-36-convergence`  
**Ngày cập nhật**: 2026-11-18  
**Trạng thái**: Sẵn sàng triển khai & nghiệm thu  
**Các mẫu mục tiêu**:
- **38**: `C38` (`cl-thiep-cuoi-38`, `thiep-cuoi-38`, *"Thiệp cưới đỏ đô chữ viết tay trắng"*) và `CD-38` (`cd-hoang-kim-lam`)
- **1657 → 165 & 157**: `C165` (`cl-thiep-cuoi-165`, `thiep-cuoi-165`, *"Thiệp cưới kem chữ vàng Save the Date"*) và `C157` (`cl-thiep-cuoi-157`, `thiep-cuoi-157`, *"Thiệp cưới bài đăng voan hoa trắng"*)
- **163**: `C163` (`cl-thiep-cuoi-163`, `thiep-cuoi-163`, *"Thiệp cưới đỏ gạch minh hoạ xoay"*)
- **36**: `C36` (`cl-thiep-cuoi-36`, `thiep-cuoi-36`, *"Thiệp cưới trắng bạc khung vòm"*) và `CD-36` (`cd-hoang-kim-ii-tim`)

## Yêu cầu chức năng trọng tâm
- **FR-001 (Sạch thương hiệu giữ chỗ kể cả lỗi gõ `CinneLove`)**: Mở rộng `scrubBrand` và bộ lọc text walker để nhận diện `cin+elove(\.me)?`, dọn sạch `"Thiết kế thiệp cưới online tại cinelove.me"` (`C165`/`C157`) thành `"Thiệp cưới online"` và `"Trung tâm tiệc cưới CinneLove"` (`C36` `MtxKg-VyPN`) thành `"Trung Tâm Tiệc Cưới Grand Palace"`.
- **FR-002 (Suy luận Google Maps cho địa chỉ giữ chỗ `'CineLove thiệp cưới online'`)**: Trong `inferMapAddress`, loại bỏ chuỗi giữ chỗ `'CineLove thiệp cưới online'` (nằm trên `C165`, `C157`, `C163`) để tự động suy luận địa chỉ thực tế lân cận (`"Khách sạn Grand Palace, Tòa nhà A, Tầng 9, Sảnh tiệc Happiness"`), đồng thời loại trừ dòng footer `"Thiệp cưới online"` khỏi `extractCandidates`.
- **FR-003 (Khôi phục cục bộ ảnh sạch watermark đạt `outsideRegionExact: true`)**: Sửa toàn bộ vùng ảnh lỗi còn sót vết watermark/nhòe trên `C38` (2 ảnh), `C165` (7 ảnh), `C157` (2 ảnh) và `C36` (9 ảnh) giữ `outsideDiffPixels === 0` so với bản inpainted gốc, đăng ký vào `templateImagePolicy.json` và xuất manifest mới (bao gồm `catalogImageUrls.json` cho `C36` `3cd61656a24a4340bc6f4f3c-v2.webp`).
- **FR-004 (Kiểm thử trình duyệt thật `390×844` & `1280×800`)**: Xác minh từng mẫu trên bản build production ở cả chế độ Video Demo (`/preview/<slug>`), danh sách mẫu (`/mau-thiep/cinelove`, `/mau-thiep/chungdoi`) và Modal chi tiết (Lịch, Đếm ngược, Google Maps, RSVP chuột/bàn phím + thông báo demo, QR SVG offline, ẩn `#cinelove-toolbar`, không có nút mắt nổi).
