# Kiểm tra trình chỉnh sửa thiệp Lovea — 04/12/2026

Đã triển khai trực tiếp trong frontend, trạng thái **cục bộ, chưa xuất bản/commit/push**. Phạm vi là editor nội dung thiệp, theo xác nhận của người dùng; không làm lại trang chủ hoặc avatar.

Mở: [Trình chỉnh sửa CL122](http://localhost:5183/editor-template/thiep-cuoi-122). Route tạo hoặc tái sử dụng nháp cục bộ của mẫu này theo cơ chế sẵn có.

[Ảnh máy tính](http://localhost:5183/screenshots/lovea-editor-desktop.png) · [Ảnh điện thoại](http://localhost:5183/screenshots/lovea-editor-mobile.png) · [Bảng công cụ](http://localhost:5183/screenshots/lovea-editor-mobile-tools.png) · [Bản xem trước đã tải](http://localhost:5183/screenshots/lovea-editor-mobile-preview.png) · [Trang xem ảnh và kết quả](http://localhost:5183/screenshots/lovea-editor-review.html).

Các link localhost chỉ dùng trên máy đang chạy dự án. Chưa thiết lập/xác minh địa chỉ LAN hoặc truy cập Internet từ thiết bị khác.

## Nguyên nhân và thay đổi

| Mã | Bằng chứng trước sửa | Kết quả sau sửa |
|---|---|---|
| E01 · P0 | Sidebar397+345px shrink-0 làm main0px ở390px và26px ở768px. Overflow-hidden che phần mất bố cục. | Từ1200px giữ ba vùng; dưới1200px mở một panel dialog/lần. Canvas vừa vùng đo thật, có zoom/cuộn trong vùng riêng. |
| E02 · P0 | Nhánh catch lưu dùng navigator.onLine để suy ra thành công; nháp mới đã có syncedRevision1; toast luôn xanh. | Ack ban đầu0. Phân biệt savedLocally/savedToBackend và nguyên nhân lỗi; chỉ tăng ack sau phản hồi hợp lệ. POST tạo ID phải PUT đủ editorData trước khi nhận thành công. |
| E03 · P1 | Toolbar bị cắt, status ẩn dưới1024px; nhiều mục chạm28px. | Năm thao tác chính44px trở lên, nhãn trạng thái luôn hiện và có status/alert live region. Nền toolbar giấy, hành động chính Wine. |
| E04 · P1 | Accessibility tree có46/54 trường không tên. | Nhãn được nối ngay tại source; tên cho input/textarea/select/file, upload focus-visible. Các nhánh được kiểm tra AX không còn control thiếu tên. |
| E05 · P1 | Theme radiogroup dùng sai semantics; tab không công bố lựa chọn. | Tool/inspector/theme có aria-pressed; native popover cho lựa chọn phụ. Ảnh ở strip dùng button thay div. |
| E06 · P1 | Preview fixed-div không có focus/Escape; nhấn Escape còn2iframe. | Native dialog có tên, focus và trả focus. Escape trong iframe cùng nguồn cũng đóng preview. Canvas gốc không remount. |
| E07 · P2 | Checklist đánh đồng đã có dữ liệu với thông tin đúng; ngày sharedData khác canvas. | Ghi rõ “Các mục đã có thông tin”, yêu cầu đối chiếu với xem trước; không tự sửa ngày/tên. |

Phát hiện thêm trong vòng kiểm tra: menu Trạng thái trước đây có thể đổi sang published trước khi API xác nhận; lựa chọn này nay gọi cùng luồng xuất bản có kiểm tra thành công. Lỗi xuất bản giữ nháp và không hiện cửa sổ chia sẻ thành công.

## Hành vi lưu sau sửa

- Offline/chưa đăng nhập: lưu trên thiết bị nếu ghi được, nói rõ chưa đồng bộ.
- HTTP401/503, lỗi mạng hoặc phản hồi không hợp lệ: giữ ack trước đó, không báo đồng bộ thành công.
- Full PUT xác nhận đúng ID/template mới nhận ack; không chọn ngẫu nhiên mẫu khác nếu metadata không khớp.
- Lỗi quota/storage: không nhận nhầm backup hoặc bản chính đã ghi; giữ thay đổi đang có trong RAM và báo thử lại.
- Save/publish được xếp hàng theo page/session; thay đổi mới trong lúc chờ được giữ. Đổi tài khoản trong lúc request không nhận ack về tài khoản mới.
- Bản công khai dùng snapshot của lần xuất bản đã xác nhận. Autosave nháp mới không tự ghi đè nội dung công khai; muốn cập nhật phải Xuất bản lại.

## Kiểm thử thực tế

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Chrome headless/CDP | **51/51 đạt** | browser-checks/results-chrome.json |
| Edge headless/CDP | **51/51 đạt** | browser-checks/results-edge.json |
| Rà cuối tab nâng cao/đổi mẫu/contrast | **9/9 trên Chrome và9/9 trên Edge** | browser-checks/finish-chrome.json; finish-edge.json |
| Save helper | **35/35 đạt** | save-checks/results.json |
| TypeScript và build production | **Đạt** | typecheck-final.log; build.log |
| Oxlint | **Exit0**, còn7 cảnh báo mã cũ | lint.log |
| Workspace integrity | **Chưa đạt:5 lỗi có sẵn**, không phải tất cả kiểm tra repo đều xanh | workspace-integrity.log |
| Impeccable detector | Đã chạy và xem finding | detector-new.json; các advisory không được tự coi là lỗi render |
| Ảnh render thật | Desktop1440×1000, mobile390×844, panel và preview sau tải | browser-checks/evidence/lovea-editor-*.png |
| Graphify | Cập nhật code-only và xuất HTML | graphify.log |

Các viewport đã đo:320×740,375×812,390×844,430×932,768×1024,1024×768,1280×800,1440×900,1920×1080 và844×390. Đo rect thực của main/frame/toolbar, không chỉ đọc scrollWidth. Toolbar nằm trong viewport; canvas không còn bị sidebar che mất. Thiết bị ngang thấp có vùng canvas189px thay vì37px trong lần rà giữa chừng; lối tắt ảnh vẫn có trong Nội dung.

Đã kiểm tra chuỗi touch tổng hợp mở panel, Escape/focus return, nhập nội dung rồi đóng/mở panel, resize nhiều lần, selected photo properties, các tab cơ bản/nâng cao/cài đặt, xem trước tải xong, chọn theme, reduced-motion, save503/401/offline, publish fail/success, menu trạng thái, nháp sau publish, tải lại và quota. Các kiểm tra trước reload xác nhận cùng iframe và cùng contentDocument. Không có exception JS không bắt trong hai suite.

Vòng cuối kiểm tra riêng Các lớp/Đổi mẫu/Khôi phục: tên control, Enter mở xác nhận đổi mẫu, Escape trả focus, lỗi quota hiện trong chính dialog và không đổi mẫu/iframe. Đã sửa một selector màu quá rộng làm nền tiêu đề chương tối; màu đo sau sửa là giấy rgb(255,248,239), placeholder rgb(115,100,94).

API và tài khoản trong suite được intercept bằng fixture; không ghi API/database thật, không consent Google và không xuất bản thiệp thật. Bộ helper kiểm tra thêm pending-edit, xếp hàng, đổi tài khoản, DTO sai, storage silent failure, partial create và metadata template mơ hồ. Đây là kiểm tra hành vi, không phải phép đo FPS phần cứng.

## Đánh giá Impeccable

| Hạng mục | Trước | Sau | Giới hạn |
|---|---:|---:|---|
| Accessibility |1/4|3/4| Các nhánh đã kiểm tra có tên/state/focus; chưa chứng nhận WCAG toàn editor. |
| Hiệu năng |3/4|3/4| Giữ iframe và observer theo resize, không thêm loop vị trí; chưa đo thiết bị thật. |
| Theming |2/4|2/4| Shell có palette scoped; phần panel cũ còn nhiều class/token trực tiếp. |
| Responsive |0/4|3/4|10viewport, touch mô phỏng; chưa thử thiết bị thật. |
| Implementation integrity |1/4|3/4| Sửa xác nhận lưu và checklist; còn khác biệt dữ liệu mẫu cần người tạo thiệp đối chiếu. |
| **Tổng** |**7/20**|**14/20**| Điểm audit nội bộ, không phải chứng nhận trình duyệt hoặc accessibility. |

Detector cảnh báo Inter là font phổ biến: giữ vì đây là font UI đã có của Lovea và phù hợp Operate. Advisory radius/color thuộc shell riêng được ghi ở DESIGN.md cùng thư mục editor; selector nhắm class9px/10px để tăng cỡ chữ không phải khai báo chữ mới ở9px. Không miễn trừ lỗi thực tế bằng cách bỏ detector.

## Dữ liệu và giới hạn còn lại

- CL122 đang có sharedData ngày **16/12/2025**, trong khi chữ ngày trên canvas gốc là **28.12.2026**. Preview sử dụng sharedData theo luồng hiện có nên có thể hiện16/12/2025 trên bìa. Không tự đổi dữ liệu hoặc năm mẫu. Các trường tên đang chứa Hà Nhi/Mạnh Đạt; đợt này không tự suy đoán hoặc đổi vai trò cô dâu/chú rể. Checklist6/6 chỉ là có dữ liệu.
- Chưa thử Firefox/WebKit/Safari iOS, Chrome Android hoặc thiết bị vật lý; touch là CDP tổng hợp, viewport là mô phỏng. Chưa thực hiện publish thật trên tài khoản người dùng.
- Lint còn7 cảnh báo ở canvas bridge/Page và hai invitation component có sẵn; không có lỗi lint chặn build. Không sửa các thành phần thiệp gốc chỉ để xóa cảnh báo.
-5 lỗi integrity hiện có: catalog frontend/backend khác nhau; thiếu reference-assets/archives/chungdoi.com.zip; tools/investigation; tools/investigation/reference/mehappy_rules.css; tools/investigation/baselines/20261111. Không phục hồi hoặc thay catalog/archive ngoài phạm vi.
- Các agent hỗ trợ dừng trước vòng review cuối vì giới hạn dịch vụ. Root thực hiện tích hợp, sửa finding mới và chạy các kiểm tra cuối ở trên.

## File triển khai

Trong `frontend/src/features/cinelove-editor/`: CineLoveEditorPage.tsx, EditorToolbar.tsx, EditorPanel.tsx, EditorModal.tsx, useEditorViewport.ts, editor-workspace.css, cineLoveAutosave.ts, cineLoveTypes.ts, cineLoveSaveSupport.ts, DESIGN.md.

Caller cần theo contract mới: `frontend/src/pages/MyPagesPage.tsx` bắt lỗi quick-publish; `frontend/src/features/account-dashboard/dashboardData.ts` kiểm tra lỗi lưu khi restore. Không làm lại thiết kế dashboard.

Đặc tả/plan/tasks/checklist và bằng chứng ở thư mục spec108. Surface brief ở `frontend/.impeccable/surfaces/editor-workspace.md`. Không cài dependency mới hoặc thay backend/API. Graph ở graphify-out được tạo bằng CLI, không sửa tay.
