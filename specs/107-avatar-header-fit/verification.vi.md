# Avatar cân với thanh menu — 04/12/2026

Trạng thái: cục bộ, chưa commit/push/xuất bản. Trang chạy http://localhost:5183/ . Avatar chỉ xuất hiện sau đăng nhập; ảnh bàn giao dùng fixture QA, không phải phiên hay ảnh cá nhân của người dùng thật.

## Đã chỉnh

- Thu gọn nút từ72×44px thành58×44px trên tablet/desktop và44×44px tròn trên điện thoại tối đa640px; ảnh từ36px xuống30px.
- Container flex loại khoảng hở inline baseline, căn giữa với CTA/hamburger/nút gói. Giữ vùng chạm44px.
- Mũi tên chỉ hiện trên màn hình lớn, xoay nhẹ khi mở; màu và viền phù hợp hero tối, header sáng/sau cuộn và dashboard.
- Menu giữ7 mục, Google refresh, ảnh thật/initials, trạng thái active, Escape/outside/focus và cuộn trong màn hình thấp; public mobile tính safe-area mép phải.
- Không sửa Header, backend, API, dữ liệu, nội dung/animation thiệp hoặc marquee. Sửa thêm một dòng năm bản quyền trong HomeReferenceFooter: đưa Date ra ngoài render để bỏ cảnh báo lint mới, giá trị năm không đổi.

Source chính: `frontend/src/features/account/AccountMenu.tsx`, `account-menu.css`; điều chỉnh nhỏ `features/marketing/home/HomeReferenceFooter.tsx`. DESIGN/sidecar/surface đã đồng bộ geometry mới.

## Baseline và kiểm tra

Baseline18/18: Home/dashboard tại390/768/1024/1440px không tràn hoặc chồng menu; trigger cũ rộng72px và lệch tâm public khoảng1,8px/dashboard0,5px. Không coi các hành vi đã đúng là lỗi mới.

Build production và lint exit0; lint còn7 cảnh báo cũ ở editor/invitation, không cảnh báo trong phần chỉnh avatar/HomeFooter. Impeccable exit0,0 primary/0 advisory. Graphify đã cập nhật code-only và xuất HTML:2528 nodes/6258 edges/136 communities.

Hậu kiểm browser đọc trực tiếp `browser-checks/final-chrome-results.json` và `final-edge-results.json`. Matrix gồm Home/dashboard tại320/375/390/430/768/1024/1280/1440/1920px, màn hình thấp, ảnh30px, trigger44/58px, tâm so nút bên cạnh, popup trong viewport, keyboard/Escape/outside,7 mục, avatar↔hamburger, màu trước/sau cuộn, giảm chuyển động, ảnh hỏng và tên/email dài. Profile/API/ảnh là fixture QA được cô lập, không đổi phiên thật.

Kết quả cuối: **Edge58/58** ở lượt đầy đủ; **Chrome57 case đầy đủ +1 case focus chạy lại đạt**, không ghi đè trace lần đầu. `browser-checks/verification-summary.json` có allPassed=true và tham chiếu các lượt thực tế. Lệch tâm tối đa0px trong matrix18 tổ hợp Home/dashboard; trigger đúng44/58×44, ô ảnh30×30;320×568 và844×390 cuộn đến Đăng xuất được. Không lỗi runtime mới. Scope chỉ kiểm tra browser/CDP, không thay kết quả thiết bị vật lý.

Hai giả định harness ban đầu đã được hiệu chỉnh: chờ160ms transition trước đo màu sau scroll; reduced-motion toàn hệ thống dùng0,01ms!important, không phải chính xác0s. Native keyboard focus cần đưa Tab về đúng nút, không suy từ programmatic focus. Không sửa ứng dụng để bỏ kiểm tra.

Ảnh đã mở xem: Home390/1440, menu và dashboard; avatar cân hàng, không che/chồng nút khác, menu dài vẫn cuộn được. Google G trong fixture chỉ kiểm tra nhánh ảnh; ứng dụng thật dùng ảnh hồ sơ hoặc chữ cái tên.

## Giới hạn

Viewport/touch mô phỏng trên browser cục bộ; chưa Safari/Firefox hoặc điện thoại vật lý. Không thực hiện consent Google mới/đổi ảnh thật hay luồng thanh toán vì không thay nghiệp vụ. Kiểm tra integrity toàn workspace gần nhất ởspec106 còn5 lỗi nền đã ghi, không nhận toàn repository xanh.

Link localhost chỉ mở được trên máy chạy dự án. Các ảnh mới và link trang chủ được kiểm tra trước bàn giao. Không tạo lại trang setup tài khoản công khai đã gỡ.

Ảnh bàn giao: `/screenshots/lovea-avatar-header-mobile.png`, `/screenshots/lovea-avatar-header-desktop.png`, `/screenshots/lovea-avatar-dropdown-mobile.png` và `/screenshots/lovea-avatar-dropdown-desktop.png`. Ảnh/font đã tải trước capture; ảnh và danh tính QA được ghi rõ, không thay dữ liệu ứng dụng thật.
