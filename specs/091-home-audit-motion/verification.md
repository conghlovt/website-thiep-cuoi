# Kiểm tra audit và hiệu ứng trang chính Lovea

Ngày03/12/2026. **Bản cục bộ, chưa xuất bản.**

## Kết quả

Đã sửa ba findingP2 trong [audit](audit.md): focus rõ trên nền tối, nút giữ vị trí khi hover, reduced motion vẫn có phản hồi màu. Bổ sung entrance một lần cho tiêu đề, frame ảnh và nhóm thẻ; hover icon/ảnh con trong khung; dòng tên khách mời có phản hồi nét gạch. Không đổi nhận diện, nội dung, ảnh gốc, dữ liệu mẫu hoặc luồng mở thật.

Vòng focus đã đo trên wine tăng tương phản2,28→16,47:1. Các control trong kiểm tra1440/390/320 đều có tên, một H1, label input đúng, không tràn ngang hoặc target dưới24px trong phép đo. Không suy ra chứng nhận WCAG toàn trang từ các mẫu kiểm tra này.

## Motion và tương tác

`node specs/091-home-audit-motion/verify-motion.cjs` đạt:

- Text opacity1; heading/image/card trở về trạng thái nghỉ; không ẩn nội dung mặc định.
- Entrance chỉ chạy một lần, kéo ngược không phát lại; tối đa4 animation quản lý đồng thời.
- Nút hover không đổi tọa độ/kích thước; reduced không có entrance không gian và vẫn đổi màu120ms.
- Đổi reduced giữa animation kết thúc đúng sau cập nhật style/paint; focus/pointer hoặc rời viewport đưa target về vị trí nghỉ. Có guard chống callback observer đã dispose khởi động animation lại.
- Thiếu Web Animations API vẫn hiện nội dung; điều hướng sang catalog dọn animation của HomePage đã unmount.

`motion/report.json` và `motion/{normal,reduced}/{text,image,cards,button}/` lưu chuỗi ảnh và số đo. Đây là các trạng thái rời rạc, không đo FPS.

Native Impeccable motion-capture thành công cho **cùng hành động hover nút hero**, cùng viewport1000×760 và vùng chụp:

| Chế độ | Animation ghi nhận | Frame | Finding công cụ |
|---|---|---:|---:|
| Normal | màu160ms, icon180ms |9|0|
| Reduced | chỉ màu120ms |9|0|

Xem `native-motion/summary.json`, `native-motion/{normal,reduced}/filmstrip.png`, `button-filmstrip.png` và `index.html`. Report đầy đủ có DOM snapshot lớn, không cần mở để xem tóm tắt.

## Regression toàn trang

`node specs/091-home-audit-motion/verify-regression.cjs` đạt35 render theo7 vùng tại1440/900/390/320/720px, ảnh đã tải xong, không tràn ngang. Có ảnh toàn khối và điểm nối gallery. Ảnh lazy được yêu cầu tải trước khi chụp vùng QA.

Tên60 ký tự/reset, bốn bước và aria state, Space native, touch giả lập, FAQ mở hai câu, tương phản CTA và157 ID duy nhất đều đạt; không Runtime.exceptionThrown. Bằng chứng tại `regression/evidence/checks.json`. Kiểm tra hash của157 HTML thiệp nguồn không đổi.

## Kiểm tra mã nguồn và tài nguyên

- Build và lint exit0, có warning cũ ở editor/invitation và bundle lớn. Không thay dependency.
- Detector cuối trong `detect-after.json`: không finding. Advisory màu underline phát sinh trong lúc triển khai đã được đổi về token wine hiện có.
- Hook dùng một observer, animation tạm thời và listener được dọn; không thêm RAF loop hoặc `will-change` thường trực. Hiệu ứng không áp dụng vào iframe thiệp hoặc gallery đang chạy.
- Graphify extract/export thành công:2046 nodes,4934 edges,119 communities; JSON/HTML đã cập nhật.
- Bốn raster có sẵn được quét metadata:0 thiếu nguồn. Đợt091 không sinh/chỉnh ảnh hoặc metadata; chỉ thêm frame CSS. Các ảnh chụp QA là bằng chứng, không phải tài nguyên thay thế thiệp.
- Các thay đổi có sẵn ở index.html, nhóm TemplateCard/preview và những phần ngoài phạm vi giữ nguyên.

## Review và giới hạn

Review motion và finish đều **ship** trong phạm vi bằng chứng đã xem; xem [review](review.md). Chưa đo FPS/frame timing, thiết bị vật lý, Safari, bàn phím ảo thật hoặc browser zoom200% native. Khung720px là kiểm tra bố cục hẹp, không phải bằng chứng zoom native. Không tuyên bố hiệu năng thiết bị thật hoặc WCAG đầy đủ.

Workspace verifier vẫn báo5 lỗi nền: FE/BE catalog khác nhau; thiếu archive `reference-assets/archives/chungdoi.com.zip`, `tools/investigation`, file `mehappy_rules.css` và baseline `20261111`. Không sửa các dữ liệu/đường dẫn ngoài phạm vi. Impeccable còn cảnh báo metadata Platform cũ không đúng enum; công cụ đang xử lý dự án như web, không tự sửa cấu hình sản phẩm.

## Preview

[Trang chính](http://127.0.0.1:5173/) · [Phần nội dung khi cuộn](http://127.0.0.1:5173/#lovea-guest-experience). Link127.0.0.1 chỉ dùng trên máy chạy dự án; chưa xuất bản hoặc xác minh truy cập từ thiết bị khác.
