# Rà soát và sửa giao diện Lovea — 05/12/2026

Đã triển khai trực tiếp theo Impeccable và Spec Kit, **bản cục bộ, chưa commit/push/xuất bản**. Scope là website Lovea trong `THIEP_CUOI_ONL/frontend`: public, auth, dashboard, quản lý thiệp, editor, preview và trạng thái lỗi. `frontend-admin` là ứng dụng riêng theo PRODUCT.md, không thuộc đợt này.

[Xem toàn bộ ảnh và kết quả](http://localhost:5183/screenshots/lovea-ui-audit/index.html) · [Kho mẫu](http://localhost:5183/mau-thiep) · [Xem trước CL122](http://localhost:5183/template/thiep-cuoi-122/preview).

Link localhost chỉ dùng trên máy chạy dự án; chưa kiểm tra địa chỉ LAN hoặc truy cập Internet từ thiết bị khác. Ảnh dashboard dùng fixture, không phải thông tin tài khoản thật.

## Kết quả chính

Đã sửa **11 nhóm lỗi** (8P1,3P2), dựa trên source và render/tương tác. Không thay bố cục những trang không có lỗi. Matrix trước sửa không tràn ngang; lỗi quan trọng nằm ở thao tác, trạng thái và định danh thiệp.

| ID | Trước sửa / nguyên nhân | Sau sửa / bằng chứng |
|---|---|---|
| UI01 | Feed ẩn sidebar/panel trên phone/tablet nhưng close/QR/lời chúc chỉ tác động vào phần bị ẩn. | Toolbar quay lại/chọn mẫu khi sidebar mất; panel native dialog dưới1024px. Chạm QR/lời chúc hiện nội dung thật, iframe không đổi khi đóng/mở/resize. |
| UI02 | Info/demo dùng div, thiếu protected focus/scroll. Escape của card nền có thể kéo focus; Escape iframe không tới parent. | ModalSurface native, stack/focus/scroll lock có nesting. Info→Demo cùng surface, Escape iframe và trả focus về card mở. Form lời chúc có Escape riêng; listener/tài liệu iframe cũ được tháo khi rời DOM. |
| UI03 | Guide tìm activeArticle trong toàn bộ danh sách trước tập đã lọc. | Nội dung bài đọc thuộc chuyên mục chọn; nút bài có pressed/state và liên kết vùng đọc. Kiểm tra4chuyên mục. |
| UI04 | Support input uncontrolled; chip/reset đổi query nhưng ô nhập không đổi. Chữ input mobile12px. | Controlled input, chip/reset khớp giá trị/kết quả, mobile16px. Có trạng thái không có kết quả. |
| UI05 | Tab pháp lý cast query không validate, tab lạ làm rỗng nội dung. | Tab hợp lệ giữ nguyên, tab lạ về Điều khoản. Đã kiểm tra6tab và unknown. Không sửa nội dung điều khoản. |
| UI06 | Public Routes không có wildcard con; URL lạ để main rỗng. | Màn hình không tìm thấy có heading Lovea, đường về trang chủ/kho mẫu. Đây là fallback UI của SPA, không thay HTTP routing server. |
| UI07 | Public slug không tồn tại vẫn dùng mẫu đầuCL42. | Phân biệt thiếu thiệp/lỗi mạng, có retry. Không render thiệp khác khi không có dữ liệu. |
| UI08 | Share lấy URL catalog phía sau modal; clipboard rejection không catch; panel/link mobile không tiếp cận được. | Share và QR theo route đúng mẫu; copy success/error trung thực, có URL readonly để chọn thủ công. Input lời chúc có tên và ghi minh họa; không gửi dữ liệu thật. |
| UI09 | Metadata guide/legal/pages mặc định CineLove và canonical sang website khác. | Website title mặc định Lovea/current origin, giữ override rõ ràng. Tên provider CineLove vẫn giữ khi là dữ liệu nguồn hợp lệ. |
| UI10 | Copy188mẫu, trial3ngày, ảnh vô hạn, bảo toàn100%/tự cập nhật published và thuật ngữ pageId gây hiểu nhầm. Một card sinh số lượt xem/thích khi giá trị0. | Bỏ số/claim không có dữ liệu; guide theo luồng backup/kiểm tra/Xuất bản lại; MyPages dùng ngôn ngữ người dùng. Badge giữ vị trí, dùng count đã cho hoặc0; không sinh số giả. Không đổi giá/quota. |
| UI11 | Router chấp nhận CL122 nhưng resolver chỉ nhận một số dạng mã; public UUID và nguồn published có thể rơi về mẫu đầu hoặc dùng draft. | Lookup chung CL/slug/reference; UUID khớp exact ID+source từ API list hiện có. Viewer dùng source/templateCode của snapshot đã xuất bản. loadedSlug ngăn lóe thiệp cũ khi SPA đổi URL. |

Chi tiết trước sửa và task map: `issues.vi.md`. Không mặc định mọi nguyên nhân trong một checklist đều tồn tại; các lỗi trên có bằng chứng cụ thể.

## Kiểm tra thực tế

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Render matrix | **26màn hình ×5viewport =130lượt đo**;0tràn ngang,0header bị cắt,0control thiếu tên trong AX được rà,0exception JS không bắt | browser-checks/audit-after.json |
| Tương tác Chrome | **58/58 đạt** | browser-checks/results-chrome.json |
| Tương tác Edge | **58/58 đạt** | browser-checks/results-edge.json |
| Định danh/template identity | **14/14 Chrome và14/14 Edge đạt** | browser-checks/identity-chrome.json; identity-edge.json |
| Hồi quy lưu nháp108 | **35/35 đạt** | save-regression.log; ../108-editor-ui-remediation/save-checks/results.json |
| TypeScript và build production | **Đạt** | typecheck.log; build.log |
| Oxlint | **Exit0**,7cảnh báo mã cũ,0error | lint.log |
| Workspace integrity | **Còn5lỗi baseline**, không đánh dấu gate này đạt | workspace-integrity.log |
| Impeccable detector | Đã chạy toàn source trước và component mới sau; findings được đối chiếu phạm vi/render | detector-before.json; detector-new.json |
| Ảnh | Mobile/desktop của26màn hình;6ảnh toàn trang1440px; popup/preview/panel sau font/iframe tải | browser-checks/evidence-edge; evidence-full; captures.json |
| Graphify | **2576nodes,6407edges,149communities**, code-only và export HTML | graphify.log |

Matrix dùng320/390/768/1024/1440px. Bộ kiểm tra preview thêm1920×1080 và844×390; có390×844/320×740/768×1024 để kiểm tra chiều cao thật, panel và thao tác chạm. Đo rect card/viewport/header, không chỉ nhìn scrollWidth hoặc đọc mã nguồn.

Đã kiểm tra: mọi chuyên mục guide; support quick/reset/empty; legal tabs/unknown; metadata; URL không tồn tại; public404/503/retry; login error/focus/giữ input; register labels; dashboard tên/email dài, dropdown/Escape, API error/retry; native Info tab/focus/scroll; form lời chúc lồng nhau; Info→Demo→Info→close; Escape từ iframe; toolbar/frame ở8kích thước; QR/wishes mobile; resize khi panel mở; clipboard success/rejected và link chọn tay; giảm chuyển động; đường về catalog khi vào preview trực tiếp.

Identity checks dùng CL-122/CL122/c0122/query, editor alias, published source, UUID metadata, metadata không khớp, draft đổi mẫu sau publish, SPA đổi slug đang tải và legacy redirects. Một nhóm này dùng fixture API/nháp của profile QA riêng, không ghi database thật.

## Phạm vi màn hình

Public: `/`, `/mau-thiep`, `/ve-lovea`, `/bang-gia`, `/ho-tro`, `/dang-nhap`, `/dang-ky`, `/huong-dan`, `/phap-ly`, privacy tab, `/pages`, `/mau-thiep/cinelove`.

Dashboard: tổng quan, invitations, wedding-profile, websites, favorites, wishes, rsvp, plans, profile và support. Auth/session và dữ liệu dài/empty/error được mô phỏng.

Editor/preview: `/editor-template/thiep-cuoi-122`→editor, feed preview CL122, missing invitation và unknown route. Alias `/tao-thiep`, `/edit/:slug`, `/preview/:slug`, `/preview?template=...` cùng các tab pháp lý được kiểm tra riêng. Các route động dùng chung component được kiểm tra wrapper/mẫu đại diện; không coi đó là đã đọc và xác minh nội dung từng157tài liệu thiệp.

## Đánh giá Impeccable

| Hạng mục | Trước | Sau | Cơ sở / giới hạn |
|---|---:|---:|---|
| Accessibility |2/4|3/4| Native focus/Escape, named fields/tabs; không phải chứng nhận WCAG toàn website. |
| Hiệu năng |3/4|3/4| Không thêm animation loop; observer theo DOM/resize, giải phóng iframe refs. Không đo FPS thiết bị thật. |
| Theming |2/4|3/4| Lovea title/font/Wine controls; giữ nhận diện và các token scoped. Panel cũ còn class trực tiếp. |
| Responsive |2/4|3/4|130lượt đo, mobile/tablet panel/toolbar; touch là CDP, chưa thiết bị vật lý. |
| Implementation integrity |1/4|3/4| Không random-template/copy false success/count giả; còn dữ liệu cũ cần đối chiếu ngoài scope. |
| **Tổng** |**10/20**|**15/20**| Điểm audit nội bộ, không phải kết quả Lighthouse hay chứng nhận trình duyệt. |

Detector mới có advisory endpoint46px của error heading; đây là cỡ hiển thị riêng cho trạng thái lỗi, không làm tràn ở matrix. Source scan toàn dự án còn finding ở component di sản/ngoài route đang chạy. Inter và cinematic materials có sẵn được giữ theo DESIGN/ảnh tham chiếu, không tự thay vì detector đánh dấu phổ biến. Không xem một advisory là lỗi render khi chưa xác minh.

## File triển khai

- Common: ModalSurface.tsx/modal-surface.css, PublicRouteState.tsx/public-route-state.css, InvitationDemoModal.tsx, TemplatePreviewMessages.tsx, TemplateCard.tsx chỉ bỏ count fallback.
- Routes/pages: AppRouter.tsx, GuidePage.tsx, LegalPage.tsx, MyPagesPage.tsx, TemplateFeedPreviewPage.tsx, InvitationViewPage.tsx.
- Marketing/support: SupportPage.tsx và metadata hook usePageMetadata.ts.
- Preview: CineLoveFeedPreview.tsx, PreviewSidePanel.tsx, cineLoveFeedLayout.css.
- Shared: hooks/useMediaQuery.ts, services/templateIdentity.ts. cineLoveAutosave.ts chỉ thêm alias lookup, không sửa queue/persistence. catalogData.ts chỉ copy guide/plan, không đổi template arrays/catalog JSON/giá/quota.
- Design scoped: features/invitation/DESIGN.md và .impeccable/surfaces/preview-ui109.md; public/root DESIGN hiện có không bị ghi đè.

Không cài dependency hoặc sửa backend. Không chỉnh controller marquee/hover, bridge/templateDomSync, ảnh gốc, tên/ngày hay animation gốc trong tài liệu thiệp. Các thay đổi người dùng ngoài phạm vi được giữ.

## Giới hạn và việc còn ngoài phạm vi

- Chưa chạy Firefox/WebKit/Safari iOS, Chrome Android hoặc thiết bị vật lý. Chưa consent Google, gửi RSVP/lời chúc thật hay xuất bản thiệp thật. API ghi trong QA bị chặn, không dùng profile/token người dùng.
- Có157template, nhưng đợt này kiểm tra UI dùng chung và mẫu đại diện, không phải nghiệm thu nội dung/ảnh/âm lịch của157thiệp.
- CL122 vẫn có chênh lệch ngày trong dữ liệu editor cũ (shared16/12/2025 so với chữ canvas28.12.2026), đã ghi ở108. Không tự đổi năm/tên/ngày của mẫu. Nháp cũ thiếu metadata nguồn published không thể suy ra lịch sử đổi mẫu một cách chắc chắn.
-7warning lint có sẵn ở canvas bridge/editor Page và hai component invitation, không có lint error mới. Không sửa tài liệu thiệp để xóa cảnh báo không liên quan.
-5lỗi integrity có sẵn: frontend/backend catalog khác nhau; thiếu reference-assets/archives/chungdoi.com.zip; tools/investigation; tools/investigation/reference/mehappy_rules.css; tools/investigation/baselines/20261111. Không thay catalog/archive ngoài yêu cầu.
- Không có review độc lập cuối do agent bị giới hạn dịch vụ; root thực hiện source review, render, fixes và QA. Không coi số đo headless là hiệu năng phần cứng thực tế.

Khuyến nghị trước triển khai thật: xác minh catalog FE/BE cùng nguồn, đối chiếu dữ liệu thiệp sẽ gửi, kiểm thử touch/keyboard trên thiết bị thực và môi trường tài khoản thật. Không có task UI còn thiếu trong scope109; các giới hạn trên được ghi rõ, không che bằng kết luận “mọi kiểm tra repo đều xanh”.
