# Issue register — audit109

Baseline: browser-checks/audit-before.json24route×5viewport=120measurements; ảnh và probe-before.json trong cùng thư mục. Không tràn ngang ở matrix cơ bản, vì vậy không reset layout/CSS toàn website. Admin không nằm trong PRODUCT.md của frontend. Source/detector là định hướng, kết luận dựa source và render/tương tác.

| ID | Mức | Screen / nguyên nhân thực tế | Bằng chứng trước | Task / nghiệm thu |
|---|---|---|---|---|
| UI01 | P1 | Feed preview mobile/tablet: sidebar và panel bị display:none, close chỉ ở sidebar; rail chỉ setActiveTab |390px: closeVisible0,panelVisiblefalse sau bấm QR |T011/13: toolbar và panel dialog, giữ iframe |
| UI02 | P1 | Info/demo modal dùng div+window keydown, không focus trap/scroll lock; Escape iframe không tới parent | Source InvitationDemoModal/CineLoveFeedPreview; standalone feed nhận role dialog false |T009/10: native surface, focus/Escape/nesting; test Info→Demo→Info→close |
| UI03 | P1 | Guide currentArticle tìm trong toàn articles trước filteredArticles |Chọn “Cẩm nang cưới” nhưng article vẫn “Bắt đầu nhanh” |T004: chọn trong tập lọc, selected state khớp |
| UI04 | P2 | Support input uncontrolled, query thay bởi quick-chip nhưng input không cập nhật; CSS12px mobile |QuickRSVP input rỗng, kết quả choRSVP; computed12px |T005: controlled input, reset,16px mobile |
| UI05 | P1 | Legal cast querytab không validate; không nhánh nội dung nào khớp |tab=unknown:0selected, không heading nội dung pháp lý |T006: fallback terms, giữ tab hợp lệ |
| UI06 | P1 | AppRouter public Routes không wildcard con |/qa-page-not-found main rỗng/h1 rỗng |T007: state phục hồi đúng brand |
| UI07 | P1 | InvitationViewPage fetchslug không thấy nhưng vẫn default WEDDING_TEMPLATES[0] |/thiep/qa-non-existent-109 hiện iframeCL42 |T008: missing/network state; không hiện thiệp khác |
| UI08 | P1 | Feed handleShare lấy window.location.href (catalog phía sau modal), writeText không catch; QR/form panel inaccessible mobile |Source handler; clipboard failure chưa feedback, đúng mẫu không đảm bảo |T012: route mẫu/copy failure/link selectable/demo label |
| UI09 | P2 | usePageMetadata default CineLove/canonical cinelove.me cho guide/legal/pages |Tab pháp lý thực: “… | CineLove” |T006: Lovea/current origin, explicit overrides giữ |
| UI10 | P2 | Copy di sản188mẫu, “bảo toàn100%”, cập nhật link tự động, trial3ngày/ảnh vô hạn và pageId lộ trong UI |Source guide/plan/Info/MyPages; catalog hiện157mẫu; publish snapshot cần thao tác Xuất bản lại |T020: copy đúng luồng đã có; không đổi giá/quota/mẫu gốc |
| UI11 | P1 | Alias CL122 được router chấp nhận nhưng resolver feed/editor có thể rơi về mẫu đầu; public UUID/published source không được map |Source resolver chỉ normalize cNN; InvitationView chọn dto.templateId UUID rồi fallbackCL42 |T019: unified resolver, exact public metadata/snapshot, loadedSlug và12identity checks |

Severity trước:0P0/7P1/2P2/0P3. Không coi “không tràn ngang” là đã kiểm tra được mọi tương tác. Hiệu năng/motion hiện tại chưa thấy lỗi mới ở baseline; giữ marquee, hover và template animations. Các finding detector về font/eyebrow/texture được đối chiếu thiết kế tham chiếu, không tự thay nhận diện.

Vòng kiểm tra mở rộng thêm UI10/UI11: tổng11finding (8P1,3P2). Escape còn xung đột với listener của card preview nền khi mở bằng bàn phím; ModalSurface ưu tiên dialog trên cùng, không sửa engine card/marquee. Form lời chúc nội bộ xử lý Escape của riêng nó trước khi đóng cửa sổ cha. Backend detail template nhận slug/code, không nhận UUID; resolver đọc public list theo exact ID+source thay vì bịa endpoint hoặc chọn mẫu khác.

## Kết quả sau sửa — 05/12/2026

**UI01–UI11: đã sửa trong phạm vi109.**58/58scenario checks và14/14identity checks trên mỗi Chrome/Edge;35/35save checks108. Matrix cuối26màn hình×5viewport không tràn ngang/header bị cắt hoặc exception JS mới. Các kiểm tra, file liên quan, ảnh và giới hạn nằm ở verification.vi.md. Tên provider hợp lệ được giữ; lượt xem/thích thiếu dữ liệu hoặc bằng0 không còn sinh số thay thế. Giá/quota/catalog JSON và tài liệu thiệp không đổi.

Không còn P0/P1/P2 đã xác minh chưa xử lý trong scope này. Đây không phải cam kết WCAG hoặc mọi trình duyệt;5lỗi integrity baseline,7lint warnings cũ và dữ liệu CL122 nêu trong báo cáo không được đánh dấu đã sửa.

Spec Kit read-only analysis:12/12FR có task (18tasks); mỗi US có independent checks,0critical artifact inconsistency. T001–003 không phải bước xin lại quyền; user đã yêu cầu sửa trực tiếp. Quy trình analyze không sửa source; implementation bắt đầu sau khi đối chiếu xong.
