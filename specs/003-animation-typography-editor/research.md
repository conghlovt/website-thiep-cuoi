# Research — Animation và typography

Ngày audit 2026-11-12. Ba agent thực hiện audit chỉ đọc là `/root/audit_animation`, `/root/audit_typography`, `/root/audit_editor`. Root đọc tài liệu, archive manifest và các frame video. Kết quả bên dưới mô tả trạng thái trước triển khai feature 003.

## Nguồn đã đọc và giới hạn

- Hai attachment `2466e682-540c-4589-aab7-0f7a766ed34a/Văn bản đã dán.txt` và `d2c1fa38-ce65-4e9b-9257-cbd6df6fa98c/Văn bản đã dán.txt` có nội dung byte-for-byte giống nhau. Nội dung được dùng làm yêu cầu sản phẩm cho phân tích và phân công.
- Đã đọc được video `D:/tải các phần mềm/Recording 2026-11-12 154021.mp4`. Metadata 110,60 giây, 1096×980, 30fps. Evidence có các frame 0–10, 20, 30, 45, 60, 80, 85, 90, 95, 100, 105, 110 giây và hai contact sheet.
- Tên `20261112-0837-38.5132834.mp4` trong tài liệu chưa tìm thấy trong workspace và thư mục video đã kiểm tra. Không khẳng định đó là cùng một file với recording mới.
- Đã đọc bytes/checksum của đủ `.z01/.z02/.z03/.zip`. `cinelove_combined.zip` là bản ghép có sẵn, manifest có 633 entry, 43 HTML, 109 font entry. Chỉ đọc/parse thành công 65 font entry, 44 entry lỗi header/offset. Cần ghép chuẩn và kiểm CRC trước khi coi archive được audit đầy đủ. Chưa có bằng chứng source split gốc bị hỏng.
- Đã đọc `1cinelove.me.zip`, manifest 1.576 entry, 542 HTML, 16 font. Có bản C42 đầy đủ tại `cinelove.me/template/thiep-cuoi-42/preview.html`. Bộ split có `pages/thiep-cuoi-42.html`, trang giới thiệu mẫu.

| File nguồn | Bytes | SHA-256 |
|---|---:|---|
| cinelove.me-1794389573457.z01 | 26214404 | fa998427666a2ca6fd9b403dc81b5132c36fac4eceed8e2ea940aa4c1ca3c526 |
| cinelove.me-1794389573457.z02 | 26214400 | 959cce6ab171bc80c2cbcd4860795e3cb7887046e412f35903a20c18be31db8f |
| cinelove.me-1794389573457.z03 | 26214400 | fd45431e30fc9d9fa99c7e037b54720a612f02c7f1d9daca86f6e45b9203e63d |
| cinelove.me-1794389573457.zip | 25468255 | 4e8b07038332ddef85e0ea3642d2c7761e878bb3c9b4195f312a72e3e88cadca |
| 1cinelove.me.zip | 140293004 | 530d710ca551473610ac8e65457819b8d119564cd8638c42cdea5b11fafddb66 |

## Kiểm kê code hiện có

Paths source trong phần này tính từ `THIEP_CUOI_ONL/`.

| Hạng mục | Bằng chứng hiện tại | Gap triển khai |
|---|---|---|
| Catalog | `frontend/src/services/fullTemplateCatalog.json` có 277 mẫu, 188 CineLove và 89 Chung Đôi, đường dẫn demo đều tồn tại | Phải giữ source identity và có adapter/verification riêng từng mẫu |
| Animation catalog | `frontend/src/features/invitation/animations/templateAnimationCatalog.json` có 188 mẫu, 12.271 record | Thiếu cấu trúc section/version/trigger/timeline và override |
| Preset editor | `CineLoveEditorPage.tsx:2911`, `cineLoveCanvasBridge.ts:996` áp dụng preset cấp trang qua CSS | Thiếu per-element UI/data, copy/paste/group và reset riêng effect |
| Runtime | `animationEngine.ts:129,181` suy fallback cho node thiếu config và dùng inline important | Mặc định tĩnh theo source, một resolver cho source/user/accessibility |
| Opening | `templateDomSync.ts:509–603`, `cineLoveCanvasBridge.ts:2140–2270` có nhiều loại opening | Cần timeline có thứ tự lớp, pause/restart/cancel theo session |
| Auto-scroll | `templateDomSync.ts:937`, bridge `:1973`, `vite.config.ts:825` | Ba cơ chế cần hợp nhất về một owner/session |
| Production | `vite.config.ts:62,604,770` enhancer hiện trong configureServer | Build pass chưa chứng minh HTML, fonts, hydration và animation production hoạt động |
| Source resolver | `cineLoveAutosave.ts:30–60`, `AppRouter.tsx:105–108` | Mẫu Chung Đôi có thể bị ánh xạ sang CineLove cùng style |
| Typography model | `cineLoveTypes.ts:106–138` có family/size/weight/align/spacing/lineHeight | Thiếu style/decoration/case/shadow và preservation contract đầy đủ |
| Typography UI | `CineLoveEditorPage.tsx:129,4070–4330` có font list 8 lựa chọn, một phần thuộc tính | Cần picker theo inventory và inspector đủ thuộc tính |
| Reset | `CineLoveEditorPage.tsx:1293–1312` xóa toàn bộ node override | Reset animation phải giữ text/photo/typography override |
| Editor pause | `CineLoveEditorPage.tsx:443` khởi tạo isAnimationPlaying=true | Mặc định pause theo yêu cầu mới |
| Persistence | `cineLoveAutosave.ts:140–150` đọc record raw, chưa có migration/schema version | Normalize versioned records, giữ dữ liệu cũ và legacy preset |
| Published | `cineLoveAutosave.ts:376–382` lưu CINELOVE_CANVAS_V1 vào editorData. `InvitationViewPage.tsx:21–65,78–84,166–184` chỉ apply designState khi có local record | Decode server snapshot và test fresh browser/profile |
| Save state | `cineLoveAutosave.ts:389–391` catch có thể dựa navigator.onLine để báo savedToBackend | Chỉ báo server saved sau phản hồi thành công thực tế |

### Phân bố animation CineLove

| Loại | Số node |
|---|---:|
| slide-up | 5099 |
| fade-in | 3054 |
| slide-left | 1711 |
| slide-right | 1641 |
| scale-in | 345 |
| zoom-in | 105 |
| slide-down | 98 |
| none | 75 |
| flip-in | 67 |
| scale-out | 51 |
| bounce-in | 16 |
| rotate-in | 9 |

188 HTML có 31 tên keyframe, mrotate xuất hiện ở 185 mẫu, blessingRise ở 165 mẫu. Chuỗi openingEffect có trong 95 HTML, snowflakeEffect ở 81 HTML. Đây là dấu vết tĩnh. 89 HTML Chung Đôi không có các marker CineLove đã quét, cần đọc JS/CSS và cơ chế render riêng để kết luận hiệu ứng của chúng.

## Font inventory đã xác minh

Trong `frontend/public/` có 552 binary riêng biệt parse được, gồm 523 WOFF2, 28 TTF, 1 WOFF, 0 OTF. Có 48 internal families, 536 file thuộc tài nguyên Chung Đôi và 16 thuộc CineLove. 45 CSS được quét, 6 CSS có tổng 1.235 khai báo font-face, trong đó hai CSS Chung Đôi có 576 khai báo mỗi file.

Probe 134 ký tự tiếng Việt precomposed cho thấy 29 file đủ toàn probe. Khi hợp subset theo internal family, 35/48 family đủ probe. Kết quả cmap chưa xác nhận browser shaping, dấu tổ hợp hoặc quyền phân phối. CineLove có 178 chuỗi family được khai báo trên 6.888 element inline.

| Family/alias | Local | Archive hợp lệ trong bản ghép | Weight/style và ghi chú |
|---|---|---|---|
| Madam Ghea | Thiếu | images/madam-ghea.woff2, .woff | 400 Regular, 134/134 probe, 9 mẫu |
| Katty Diona | Thiếu | images/katty-diona.woff2, .woff | 400 Regular, 134/134, 16 mẫu |
| RetroSignature | Thiếu | images/retrosignature.woff2, .woff | 400 Regular, 134/134, 11 mẫu |
| Perfect Beloved | Thiếu | images/perfect-beloved.woff2, .woff | 400 Regular, 134/134, 2 mẫu |
| Scarlet Bradley Script | Thiếu | images/scarlet-bradleyscript.woff2, .woff | 400 Regular, 134/134, alias dùng trong template cần xác minh |
| Sunshine Script | Thiếu | images/sunshine-script.woff2, .woff | 400 Regular, 134/134, 4 mẫu |
| Pinyon | Có | images/pinyon-1786424974218-blxctg.woff2, .woff | Local `frontend/public/legacy/cinelove/_external/assets.ngaychungdoi.com/fonts/webfonts/pinyon/pinyon-1786424974218-blxctg.woff2` |
| Playfair Display / PlayfairDisplay | Có | images/playfairdisplay.woff2, .woff | Local `frontend/public/legacy/chungdoi/chungdoi.com/fonts/PlayfairDisplay-Variable.ttf`, 400–900, 47 mẫu |
| Montserrat | Có | images/montserrat.woff2, .woff | Local `frontend/public/legacy/chungdoi/chungdoi.com/fonts/google/montserrat-*.woff2`, 100–900, 10 mẫu |
| Quicksand | Thiếu | images/quicksand.woff2, .woff | 400 Regular, 134/134, 60 mẫu |
| Carlytte | Thiếu | images/carlytte.woff2, .woff | Internal family 1FTV Carlytte, 400 Regular, 134/134, 33 mẫu |

Loader `cineLoveCanvasBridge.ts:418–479` tải Google Fonts pack tám family và đoán URL CDN từ slug. Các URL Carlytte/Quicksand trên assets.cinelove.me và assets.ngaychungdoi.com agent kiểm tra trả 403. Chỉ chờ `doc.fonts.ready` chưa bảo đảm font thiếu đã được đăng ký/tải thành công. Font loader hiện được gọi trong injectEditorStyles, cần readiness contract dùng chung cho feed/guest/editor.

## P0 C42 và video

Hai node `uiLSuZJDYq` và `L3AaCrZvGc` dùng Carlytte 44px, weight 500, letter-spacing 6px, width 332px, rotate 90deg. Nội dung lần lượt là “I love you forever” và “Nice to meet you”.

Video frame 90s cho thấy chữ script mảnh, mỗi caption một dòng xoay dọc. Screenshot bản hiện tại `scratch/cinelove-c42-regression-fixed.png` cho thấy fallback serif và caption thứ hai xuống dòng. So sánh 251 node source bằng ZIP trước đây chỉ xác nhận thuộc tính HTML, chưa xác nhận hình ảnh render.

Bảng hmtx Carlytte thật cho độ rộng ước tính khoảng 298,916px và 276,62px ở 44px cộng letter-spacing 6px. Cả hai có thể vừa width 332px trước shaping/kerning. Thứ tự xử lý P0 là đăng ký đúng face, tải thành công, đo glyph rồi mới quyết định có cần fit. Việc thu font hay thay tọa độ trước khi sửa font có thể tạo sai lệch mới.

`templateDomSync.ts:383,419,440–460` có clip canvas, bỏ qua box xoay khi kiểm tra tràn và nhận dạng tên bằng kích thước/độ dài rồi tự nowrap/thu font. Bridge `:582–666` cũng bỏ qua rotated artwork. Cần đo glyph và occlusion thật, kể cả caption xoay và phần chữ chưa được chỉnh.

| Mốc video | Quan sát từ frame | Tiêu chí dùng trong kiểm thử |
|---|---|---|
| 0s | Phong bì đỏ đóng, tiêu đề và tên ở trên | Baseline trước thao tác mở |
| 1s | Nắp mở, ảnh bắt đầu trồi lên | Thứ tự nắp và ảnh |
| 2–4s | Ảnh nhô lên, các trái tim xuất hiện | Layer ảnh/giấy/phong bì và trang trí |
| 5s | Thiệp mở, bắt đầu tiến xuống nội dung | Chuyển quyền sang cuộn |
| 6–10s | Nội dung đầu trang cuộn lên | Scroll owner và trigger |
| 20–30s | Gia đình, sự kiện, bản đồ | Typography và control tương tác |
| 45–60s | Ảnh cô dâu/chú rể | Frame/crop/layer và timing reveal |
| 80–85s | Lịch/timeline và tiến đến gallery | Continuity của scroll |
| 90s | Gallery ba ảnh, caption script hai bên | Glyph, số dòng, góc xoay và vị trí |
| 95–110s | RSVP, lời nhắn, quà mừng | Chữ đọc được và control có thể thao tác |

Các mốc là sampling quan sát. Chưa đo chính xác duration/easing của từng lớp từ video. Phần lời chúc nổi ở video là lớp UI nhìn thấy được, không mặc nhiên coi việc che nội dung là thiết kế phải tái tạo.

## Quyết định kỹ thuật cho kế hoạch

1. Tái sử dụng catalog, designState, revision/snapshot và engine hiện có. Thêm definition có source/version/sections và animationOverrides riêng. Mặc định source bất biến.
2. Resolution theo lựa chọn phần tử và quy tắc tương thích dữ liệu cũ, sau đó accessibility. Phần tử source tĩnh giữ tĩnh. Preset mới mô tả rõ hướng từ đâu đến đâu, native key giữ ý nghĩa thực của source.
3. Một InvitationRenderer/session chung điều phối source adapter CineLove/Chung Đôi, font readiness, opening timeline, reveal và auto-scroll. Tái sử dụng render/DOM bridge hiện có qua adapter.
4. Font registry dùng file thật và alias thật, tải theo template. Các font chưa xác minh đầy đủ được ghi trạng thái, không gán nhãn ready theo tên family.
5. Published snapshot phải decode từ server và dùng trong fresh browser. Local fixture hiện tại chỉ kiểm chứng một đường render cục bộ.
6. Chốt contract/type trước khi agent triển khai song song. Chỉ agent tích hợp sửa file editor/bridge lớn. Root sở hữu data contract và integration/QA để kiểm soát xung đột.

## Chất lượng bằng chứng hiện có

`tests/layout-qa/verify-cinelove-regressions.js` kiểm parser 188 mẫu và geometry của C38/C42/C61/C81/C100 qua sáu trường hợp viewport. Chỉ có một probe auto-scroll, C42 outer rotation, replay, lifecycle, editor preview và guest local fixture. Thiếu loaded font/glyph bounds, API publish fresh browser và browser test từng mẫu trong 277 mẫu.

`run-postpatch-benchmark.js` dùng estimateTextWidth/simulateTextWrap, nên các con số của nó là mô phỏng. Feature mới yêu cầu báo cáo browser riêng, so video ở cùng kích thước card và chạy cả dev lẫn production.

## Review chéo và phân công đã chốt

Ba agent đã review spec/plan/data-model/tasks sau audit. Các điểm phát hiện đã được đưa vào bản bàn giao.

- Easing nằm trong cấu hình, advanced UI, validation và snapshot roundtrip.
- Reset phần tử lưu explicit inherit khi preset legacy còn hiệu lực. Reset/undo giữ nội dung và history transaction hiện có.
- Quyền sửa renderer được chia theo file, I sở hữu types/codec/sourceAdapters/session/facade, M sở hữu templateDefinitions/motionAdapters. Source inventory có single writer I, font-results có single writer Q.
- Speed là multiplier của duration, distance là độ lớn theo CSS px của canvas và direction quyết định hướng. Scale/opacity là giá trị reveal khởi đầu, đích giữ source rest state sau override.
- Mỗi font face gắn descriptor/checksum/subset/axes của chính file. C42 giữ source weight 500, registry ghi face binary 400 và xác minh policy/render thực tế.
- Metadata typography giữ default textTransform. Quyền font phân biệt unknown với restricted/non-redistributable, việc audit local và đóng gói release có trạng thái riêng.
- Acceptance timing dùng khoảng onset đã gán từ reference frames trước triển khai và config timing nguồn, có quy tắc fail khi sai thứ tự hoặc vượt khoảng.

Kiểm tra cấu trúc bàn giao có 53 task ID liên tục T001–T053, sáu user stories. Coverage theo explicit refs đạt 25/25 FR và 10/10 SC. Không còn placeholder yêu cầu cần làm rõ. Đây là coverage kế hoạch, chưa phải coverage implementation hoặc browser pass của feature mới.
