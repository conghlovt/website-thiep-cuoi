# Đặc Tả Quy Tụ Lô Mẫu Thiệp Cưới 48, 61, 53, 40, 01, 19, 16, 56 (`027-batch-48-61-53-40-01-19-16-56-convergence`)

## 1. Mục tiêu & Phạm vi

Kiểm tra, sửa tận gốc trên runtime dùng chung và làm sạch toàn bộ ảnh/cấu hình cho 8 cặp mẫu thiệp theo thứ tự:
1. **`48`**: CineLove `cl-thiep-cuoi-48` (`C48` / `CL-048`, `thiep-cuoi-48`, "Thiệp cưới phong bì xanh rêu đồi cỏ") & Chung Đôi `cd-long-phung-v2-do` (`CD-48`).
2. **`61`**: CineLove `cl-thiep-cuoi-61` (`C61` / `CL-061`, `thiep-cuoi-61`, "Thiệp cưới tạp chí Our Love Begins") & Chung Đôi `cd-minimalism-xanh` (`CD-61`).
3. **`53`**: CineLove `cl-thiep-cuoi-53` (`C53` / `CL-053`, `thiep-cuoi-53`, "Thiệp cưới phong bì xanh dương timeline") & Chung Đôi `cd-mai-lan-trang` (`CD-53`).
4. **`40`**: CineLove `cl-thiep-cuoi-40` (`C40` / `CL-040`, `thiep-cuoi-40`, "Thiệp cưới studio trắng lịch kẹp giấy") & Chung Đôi `cd-kim-dien-vang` (`CD-40`).
5. **`01`**: CineLove `cl-thiep-cuoi-1` (`C1` / `CL-001`, `thiep-cuoi-1`, "Thiệp cưới biển xanh dải phim") & Chung Đôi `cd-anh-dao-hong` (`CD-01`).
6. **`19`**: CineLove `cl-thiep-cuoi-19` (`C19` / `CL-019`, `thiep-cuoi-19`, "Thiệp cưới kem be váy ren sang trọng") & Chung Đôi `cd-hoa-dai-hong` (`CD-19`).
7. **`16`**: CineLove `cl-thiep-cuoi-16` (`C16` / `CL-016`, `thiep-cuoi-16`, "Thiệp cưới vòm cửa hoa hồng đỏ") & Chung Đôi `cd-floral-fiesta-vang` (`CD-16`).
8. **`56`**: CineLove `cl-thiep-cuoi-56` (`C56` / `CL-056`, `thiep-cuoi-56`, "Thiệp cưới trắng xám nơ đỏ") & Chung Đôi `cd-minimalism-do` (`CD-56`).

## 2. Các vấn đề phát hiện và Yêu cầu sửa chữa

### A. Nội dung thiệp & Runtime dùng chung
1. **Hiệu ứng mở màn (`openingEffect` trong `sourceOpening.ts`)**:
   - Mẫu `C61` có `openingEffect: { type: "intro-page", duration: 6 }` và `C56` có `openingEffect: { type: "curtain", duration: 4 }`.
   - `sourceOpening.ts` dùng trực tiếp `duration` (4–6 giây) làm thời gian `opacity transition` khi người dùng bấm mở bìa (`open === true`), khiến lớp phủ `.ip-opening-container` / `.card-opening-overlay` mất tới 6 giây mới biến mất.
   - **Yêu cầu**: Giới hạn thời gian chuyển cảnh đóng lớp phủ khi mở (`open === true`) tối đa `0.9s` (`Math.min(duration, 0.9)`), giúp mở bìa mượt và phản hồi tức thì.
2. **Xóa chữ thương hiệu `"designed by cinelove.me"` (`C53` node `Wm-df63qyy`)**:
   - Trong `archivedTemplateRepairs.ts`, hàm `scrubBrand` chưa có mẫu `/(?:designed\s+by|created\s+by|design)\s+cin+elove(?:\.me)?/gi` ở đầu, dẫn đến `"designed by cinelove.me"` bị đổi thành `"designed by Grand Palace"`.
   - **Yêu cầu**: Bổ sung regex xóa sạch cụm `"designed by cinelove.me"` trong `scrubBrand`.
3. **Album ảnh tương tác `PluginPhotoGallery` (`C53` node `qu4_wt2pM9`)**:
   - Đảm bảo hai ảnh gốc trong `PluginPhotoGallery` (`5e9c5c52` và `78d1aa2b`) được thay bằng ảnh đã khử sạch watermark, đồng thời điều hướng mũi tên trước/sau và thumbnail trong `PluginPhotoGallery` hoạt động mượt, không méo ảnh.
4. **Phong bì mở (`C48` node `FlIA12U-JR` và `C53` node `cS-T-6eX-Z`)**:
   - Chạm/click/bàn phím mở phong bì hoạt động mượt, hiển thị rõ `<img class="letter-image">` sạch watermark, ẩn khung chữ mẫu `.words` (`line1..4`) và ẩn gợi ý `"Chạm để mở thiệp"` sau khi mở; khôi phục khi phát lại.
5. **Google Maps & Nút Chỉ đường**:
   - `C61` (`T1RRZo8twv`), `C40` (`kY69R2nK9R`), `C01` (`f0f02cf2`), `C19` (`map_node`), `C16` (`map_node`), `C56` (`map_node`): tự suy luận địa chỉ hợp lệ từ văn bản thiệp khi `address: "Cinelove.me"`, gán `src` Google Maps embed sạch `cinelove.me`.
   - `C48` (`MXcj3JAluy`) và `C53` (`6J-kJxn26j`, `n6baZIJAD2`): các nút `"CHỉ đường"` dạng `hyperlink` (`https://maps.app.goo.gl/...`) gắn thẻ `<a>` mở tab mới hợp lệ.

### B. Hình ảnh & Khử Watermark cục bộ (`outsideDiffPixels === 0`)
1. **Lỗi không cập nhật file `/legacy/cinelove/config/crops/*.svg` trong `scripts/import-cinelove-source.py`**:
   - Hàm `crop_view(image_url, crop)` chỉ kiểm tra `if not target.is_file():` nên các file SVG crop tạo từ lần import đầu tiên vẫn giữ ảnh base64 cũ chưa xóa watermark (`5c8a3c2a`, `f5d57e39`, `a33916ce` của `C53`; `ccbbbbe7`, `827626c0`, `3fbe8d1d`, `37b7888d`, `159bc818` của `C19`; `74983232` của `C16`).
   - **Yêu cầu**: Cập nhật `crop_view` trong `scripts/import-cinelove-source.py` để ghi đè file SVG bất cứ khi nào nội dung thay đổi.
2. **Hỗ trợ ánh xạ và khử watermark cho ảnh trong `_external/` và `restored/`**:
   - Mở rộng `apply_reviewed_photo_repairs` trong `scripts/build-clean-image-manifest.py` để tra cứu cả ảnh trong `_external/` và `restored/`.
   - Ánh xạ ảnh trùng lặp `uploads/0f767b27-a71b-47a7-9e12-f4992f0c79f7/b6837a6a-a808-4cf3-8aea-e02fe8c80e22` (`C16`) sang `/legacy/cinelove/inpainted/75645bb6c05b7715e6b09847.webp`.
   - Cập nhật thumbnail mặc định của `C53` (`cl-thiep-cuoi-53`) từ `cinelove-default-thumbnail.jpg` (chứa logo CineLove) sang ảnh cưới sạch của `C53`.
3. **Khử watermark & phục hồi chi tiết cục bộ (`outsideDiffPixels === 0`)**:
   - **`C48` `1065f210b3c1e7c1db9edf71.webp`**: Xóa watermark `cinelove.me` trên ngực váy cưới trắng (`x=515..735, y=350..465`).
   - **`C48` `825353a2f3cb3fff0c17e55c.webp`**: Xóa 2 watermark `cinelove.me` trên cổ áo/nơ và vạt áo vest chú rể (`x=195..310, y=245..455`).
   - **`C53` `a14e727c12ab28bdc3e3f63d.webp`**: Làm sạch vệt bẩn trên nền tường kem (`x=530..650, y=400..470`) và vết bẩn nhỏ cạnh khóe miệng chú rể (`x=345..375, y=355..385`).
   - **`C53` `5e9c5c52-0e58-4ac5-b2fc-6e3e49e7d03f.jpg`**: Khử sạch 3 cụm watermark `cinelove.me` (trên tóc chú rể, cằm/găng tay cô dâu, và bó hoa góc dưới phải).
   - **`C53` `78d1aa2b-c456-464d-b5e7-9434ac1a55e7.jpg`**: Khử sạch 3 cụm watermark `cinelove.me` (trên tóc chú rể, vai áo vest/cánh tay cô dâu, và chân váy cưới).
   - **`C40` `10ef43a8e1d0f88062d3a357.webp`**: Làm sạch vệt chữ trên nền xám phía trên đầu chú rể (`x=565..705, y=340..420`), xóa watermark `cinelove.me` trên ve áo vest trắng (`x=600..775, y=545..645`) và vệt mờ góc dưới phải (`x=820..920, y=880..940`).
   - **`C40` `aaa177a867efdccb5cf87c01.webp`**: Làm sạch các chấm trắng bất thường trên má/mắt cô dâu (`x=420..505, y=245..295`), vệt mờ góc trên trái (`x=215..365, y=55..150`) và vùng khăn voan trên vai (`x=510..625, y=365..445`).
   - **`C01` `c7ea51f2-70eb-48f6-9bff-515e25b9cc5a.png`**: Khử sạch 3 cụm watermark `cinelove.me` trên ảnh cắt RGBA (tóc chú rể, bó hoa/tay cô dâu, và gấu váy trắng) đồng thời bảo toàn kênh alpha.
   - **`C19` `ab155e05265f8ed6e8b76a4a.webp`**: Xóa chữ `"cin"` còn sót trên cổ chú rể (`x=220..280, y=415..460`).
   - **`C19` `549ff9646a94cfb1021b5422.webp`**: Làm sạch chấm đen phía trái tóc chú rể (`x=110..135, y=70..95`), vệt loang dưới tai/cổ (`x=200..255, y=280..335`) và chấm bẩn góc dưới phải (`x=410..440, y=455..485`).
   - **`C19` `61e407fad6de681646b76564.webp`**: Làm sạch vệt loang trắng/xám trên nền tường phía trên giữa hai người (`x=200..265, y=55..100`).
