# C42 — Khôi phục chữ và phần mở thiệp

Phạm vi sửa trực tiếp là C42 theo video Recording 2026-11-12 154021.mp4. Các hạng mục nâng cấp editor toàn catalog trong feature 003 tiếp tục được theo dõi riêng.

## Các lỗi đã sửa

- Font Carlytte và các font C42 bị thiếu khiến browser fallback, chữ script đổi hình dạng và xuống dòng. Khôi phục tám face local từ split ZIP gốc đã xác minh CRC32 và dùng URL chính xác của The Artisan từ font catalogue nguồn. Giữ source weight 500 và font matching theo face 400.
- Chờ face tải trước khi đo/fitting. Chỉ tự điều chỉnh chữ người dùng thực sự đổi, giữ chữ trang trí mặc định và geometry gốc.
- Card mobile bị flex min-content ép rộng hơn màn hình. Ở 390px, trước sửa card có left khoảng -94px và rộng 441px. Sau sửa card nằm từ 8px đến 326px, cả hai caption nằm trong vùng nhìn thấy.
- Bỏ cụm nút edit/like lặp đè trên card, giữ các thao tác tương ứng ở thanh điều khiển và rail. Thanh điều khiển có vùng riêng dưới iframe nên không phủ lên chữ hoặc RSVP.
- Static HTML của phong bì chứa giấy mẫu. Giải mã templateData bằng module LZUTF8 sẵn có trong archive và lấy đúng props của PluginAnimatedEnvelope rP4afTQMIg. Ảnh gốc được lấy theo URL/crop lưu trong template và lưu local, native nắp/giấy/phong bì/layer được giữ.
- Giữ keyframes trái tim/âm nhạc của template thay vì ghi đè bằng keyframes chung.
- Dùng chung bước chuẩn bị HTML cho dev và production output, gồm font-face và ảnh phong bì.

## Nguồn ảnh phong bì

Source template props dùng URL `https://cdn.cinelove.me/templates/assets/5731de59-c0f3-4fa7-9860-e5e47b829ce3/c4d45265-947c-414c-b53f-f291586faeea.jpg?crop=0,135,1280,853&resize=800x`.

Bản local nằm ở `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/images/c4d45265-947c-414c-b53f-f291586faeea-envelope.jpg`, SHA-256 `b357b9ad5a48c246bbecaf82eba92317dc408ee81858e457a10787170dc05cef`.

## Kiểm chứng

- Regression ban đầu thất bại vì FontFaceSet trống, xác nhận lỗi thực trước sửa.
- `verify-c42-typography.js` kiểm Chrome actual platform font 1FTV Carlytte, hai caption một dòng, cỡ 44px, spacing 6px, rotate90, không horizontal overflow và không bị UI ngoài iframe che.
- Kiểm tên Mai Anh/Quốc Huy dùng BucThu 39px, một dòng. Kiểm ảnh phong bì tải được, màu pocket nguồn rgb(168,70,68), opening class và opacity cuối.
- Năm viewport gồm 360, 390, 430, 768 và 1280px. Đã chạy development và xem screenshot intro/gallery. Kết quả có trong evidence/c42/development-typography-results.json.
- Production được chạy với BASE_URL=http://127.0.0.1:4173 và C42_RUN_LABEL=production. Kết quả cuối ghi trong evidence/c42/production-typography-results.json.
- Suite `verify-cinelove-regressions.js` đã pass catalog 188 mẫu/12.271 key, geometry năm mẫu, auto-scroll, replay, cleanup, editor preview và guest local fixture sau cập nhật font/layout.
- `npm run build` pass. Vite còn cảnh báo bundle lớn.

## Source liên quan

- `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontRegistry.ts`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontLoader.ts`
- `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/fonts/manifest.json` và tám WOFF2.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts`
- `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/CineLoveFeedPreview.tsx`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/cineLoveFeedLayout.css`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationKeyframes.ts`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/templateEnvelopeDefaults.ts`
- `THIEP_CUOI_ONL/frontend/src/features/invitation/legacyTemplatePreparation.ts`
- `THIEP_CUOI_ONL/frontend/vite.config.ts`
- `THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js`

## Giới hạn kiểm chứng

The Artisan được tải từ URL nguồn đã kiểm HTTP200/CORS và browser loaded. Font này vẫn phụ thuộc kết nối CDN. Các font C42 còn lại và ảnh trong phong bì đã có bản local.

Kiểm tra này xác nhận typography/occlusion/responsive/source photo và native keyframe preservation của C42. Chưa định lượng mọi onset/duration/easing theo từng frame của toàn video, và chưa nghiệm thu browser toàn bộ 277 mẫu theo feature 003.