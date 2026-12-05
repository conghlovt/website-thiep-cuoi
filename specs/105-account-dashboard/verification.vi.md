# Avatar và khu vực tài khoản Lovea — bàn giao cục bộ

Ngày04/12/2026. Route: `http://localhost:5183/dashboard` (cần đăng nhập). Chưa commit/push hay xuất bản. Link localhost chỉ dùng trên máy chạy dự án, không phải link Internet cho thiết bị khác.

## Đã triển khai

- Avatar lấy từ Google sau xác thực, lưu qua avatarUrl; email/ảnh lỗi dùng initials. Dropdown có tên/email/gói, tổng quan/thiệp/hồ sơ/đăng xuất. Sau Google/email thành công vào dashboard.
- Shell sidebar/topbar theo ảnh, giữ Lovea; overview, invitations, wedding profile, websites, wishes, RSVP, plans, favorites, profile, support. Không Video dạm ngõ/LED/quà tặng/credit AI, không ví hoặc notifications giả.
- Account cloud list + nháp thiết bị, dedup backendId; cache server không thuộc owner hiện tại bị ẩn, không xóa bản gốc. Restore canvas có validation/template mapping, không đè nháp mới hơn; nguồn khác không hỗ trợ báo lỗi rõ.
- Private RSVP chỉ đúng chủ; public wishes chỉ4 trường. Gói/hạn mức từ dữ liệu có sẵn, không giả ảnh đã dùng. Favorites per-user trên thiết bị, search thật, native drawer/focus/reduced-motion.

## File chính

Frontend: `features/account/*`, `features/account-dashboard/*`, Header, AppRouter, authService, useAccountSession, AccountPage/useSocialSignIn. RSVP types riêng; ChineseLuxuryInvitation chỉ đổi2 dòng type để giữ UI/animation cũ. cineLoveAutosave chỉ thêm2 metadata template vào payload đã có.

Backend: avatarUrl ở UserEntity/UserResponse/AuthService/OAuthAccountService, migration cộng thêm V11; private RSVP auth/owner và PublicWishDto; tests liên quan. Không đổi guest CRUD, provider token flow hoặc migration cũ.

Tài liệu: Spec Kit105, PRODUCT/DESIGN/sidecar/surfaces và hướng dẫn backend. Trang setup công khai cũ tiếp tục bị gỡ.

## Kết quả

| Phạm vi | Bằng chứng / kết quả |
|---|---|
| Backend | 57 tests sau chỉnh menu,0 failure/error/skip; Maven BUILD SUCCESS; log api-checks/google-avatar-refresh-tests.log |
| API thật / PostgreSQL | 11 kiểm tra, V11/cột avatar2048 áp dụng; register/login/me nullable và googleLinked=false của email-only đúng; owner200, khác owner404, anon từ chối; public submit giữ nguyên, public wish không trường riêng |
| Cleanup API QA | Xóa đúng2 tài khoản kiểm thử;0 user/invitation/response QA còn lại; không in/lưu password/JWT |
| Data helpers thật với storage/fetch giả lập | 26/26, gồm cache cross-account, schema/template restore, giữ draft mới hơn, backend DTO thực thiếu userId/createdAt, per-user favorites |
| Chrome | 48/48 sau chỉnh menu,5 viewport320/390/820/1440/1920 và màn hình thấp320×640/844×390; menu keyboard/touch/outside/focus/7 mục/Google refresh,9 views, search/favorite/account switch/broken photo/error/empty/retry/logout/register, Ctrl+K/reduced-motion/copy handler |
| Microsoft Edge | 48/48 với cùng phạm vi;0 runtime exception |
| RSVP network | Tối đa4 request đồng thời trong fixture8 thiệp |
| Frontend build/lint | Build0; lint0, chỉ7 cảnh báo cũ ở editor/invitation |
| Impeccable | Detector0 primary; manual visual review cuối ship ở phạm vi feature; token advisory ghi rõ dashboard variant |
| Graphify | Code-only phạm vi THIEP_CUOI_ONL,2510 nodes/6221 edges và HTML cập nhật sau chỉnh menu |

Browser dùng profile CDP riêng, API fixture có tên QA/email.invalid. Ảnh G trong fixture là asset chính thức để kiểm tra ảnh load/error, không phải ảnh Google thật của khách. Các hình này chỉ minh họa render QA; dữ liệu ứng dụng thật không được thay bằng fixture. Ảnh/raster không chỉnh sửa; chờ font và ảnh tải trước capture.

## Giới hạn còn lại

- Chưa consent/token exchange bằng tài khoản Google của người dùng; người đã đăng nhập trước V11 cần đăng nhập Google lại để nhận ảnh.
- Chưa physical device/Safari iOS/Firefox; touch là input CDP. Không tuyên bố WCAG toàn site hay hiệu năng thiết bị thật.
- Hồ sơ tài khoản hiện chỉ đọc, hỗ trợ qua link thật; nháp/yêu thích cục bộ không được nhận là đồng bộ cloud. Restore chỉ hỗ trợ canvas/schema/template được xác minh.
- `verify-workspace.py` vẫn trả1 với5 lỗi nền: frontend/backend catalog khác, thiếu chungdoi.com.zip, tools/investigation, mehappy_rules.css và baselines/20261111. Cùng các lỗi đã ghi trước feature105, giữ ngoài phạm vi, không sửa dữ liệu/archives của người dùng.

Một số lượt QA ban đầu lỗi cú pháp selector của harness/nhầm cwd npm; Edge có một lần chờ trang nền quá hạn, đã đưa tab kiểm thử ra trước bằng Page.bringToFront. Đã sửa cách chạy, không sửa ứng dụng để bỏ kiểm tra. Clipboard được stub trong harness để kiểm tra handler mà không ghi đè clipboard người dùng. Lượt cuối đạt như bảng. Report và fixtures giữ trong specs, không phục vụ lại thành trang hướng dẫn kỹ thuật công khai.

## Đối chiếu nghiệm thu

Đã đối chiếu9 FR,5 SC,10 acceptance scenarios,20 tasks và các quyết định của plan với source và bằng chứng kiểm thử. Không còn việc triển khai thiếu trong phạm vi feature105; tasks.md được giữ nguyên sau convergence. Năm lỗi workspace nền ở trên vẫn là giới hạn xác minh toàn repository.

Ảnh bàn giao chỉ là PNG giao diện kiểm thử: `/screenshots/lovea-account-dashboard-desktop.png`, `/screenshots/lovea-account-dashboard-mobile.png` và `/screenshots/lovea-account-avatar-menu.png`. Không có trang setup/hướng dẫn kỹ thuật công khai mới.

Đợt menu avatar theo ảnh bổ sung: xem menu-followup.vi.md. Popup đã đủ nhóm yêu cầu, ảnh mobile thiếu ảnh Google có hành động cập nhật ở `/screenshots/lovea-account-avatar-menu-mobile.png`; cần người dùng xác thực Google để nhận ảnh thật, không giả ảnh bằng logo G.
