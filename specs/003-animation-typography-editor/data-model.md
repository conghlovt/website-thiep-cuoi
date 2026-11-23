# Data model

Các tên dưới đây là hợp đồng thiết kế cho triển khai. Source hiện chưa có đầy đủ các field/module này.

## TemplateDefinition

- `templateId`, `templateVersion`, `source` giữ đúng catalog identity. Source gồm CINELOVE và CHUNGDOI.
- `sections` chứa section ID ổn định và danh sách element ID. Adapter giữ mapping node nguồn, kể cả ID lặp ở outer box và transition child.
- `defaultAnimations`, `openingAnimation`, `scrollAnimations`, `interactiveAnimations` được lấy từ source có provenance.
- `fontDefinitions`, `styleTokens` mô tả face thật và typography/layout mặc định.
- Mặc định bất biến. Mẫu không có chuyển động khai báo static, native effect chưa chuyển đổi dùng adapter có trạng thái hỗ trợ rõ ràng.

## AnimationConfiguration

- `elementId`, `preset`, `trigger`, `direction`, `duration`, `delay`, `easing`, `speed`, `distance`, `scale`, `opacity`, `stagger`, `repeat`, `once`, `enabled`, `order`.
- Duration/delay/stagger dùng giây, hữu hạn và không âm. `speed` và `scale` hữu hạn và lớn hơn 0. `distance` hữu hạn và không âm. `opacity` trong `[0,1]`. `repeat` là số nguyên không âm hoặc `infinite`. `order` là số nguyên không âm.
- `easing` là preset hoặc CSS timing function được browser validation chấp nhận. Native easing được giữ nguyên qua encode/decode, custom easing được kiểm trước apply, reset dùng easing gốc.
- `speed` là hệ số tốc độ cho duration, effective duration = duration / speed. Delay và stagger vẫn là giây đã chọn. `distance` là độ lệch khởi đầu theo CSS px của canvas trước responsive scaling, hướng lấy từ direction. `scale` là hệ số scale khởi đầu tương đối với source rest transform. `opacity` là opacity khởi đầu của reveal. Đích animation khôi phục source rest state sau các override typography/layout, không ghi đè chúng. Phần tử inherit giữ source endpoints nếu user chưa sửa các tham số này.
- Trigger gồm load, open, scroll, interaction và manual. Native adapter giữ source trigger nếu source có semantics riêng.
- `direction` nêu rõ điểm xuất phát/đích, không suy đổi native direction chỉ theo tên key.
- Repeat là số lần lặp bổ sung của một lần trigger. Once quyết định có được kích hoạt lại khi rời/vào vùng trigger. Hai field không thay thế nhau.
- Timeline có ordered steps, elementId/layer, thời điểm bắt đầu và configuration cho từng step.
- Các kiểu dữ liệu cần giữ tham số native ngoài tập preset chuẩn qua adapter có version, không đoán thành fade-in.

## AnimationOverride

- Kho riêng `animationOverrides: Record<elementId, {mode, configuration?}>` trên draft và snapshot.
- Mode gồm `inherit`, `none`, `custom`. Inherit dùng mặc định template. None hiển thị ở trạng thái cuối và tắt chuyển động của phần tử. Custom hợp nhất đúng các field được sửa.
- Reset phần tử lưu explicit `mode: inherit` khi legacy page preset còn hiệu lực, để resolver trở về source và không tái áp preset cũ. Chỉ xóa entry khi việc thiếu entry có cùng semantics. Reset toàn template là một transaction đưa effect overrides và legacy page preset về mặc định, giữ designState/text/photo/typography.
- Copy/paste chỉ sao chép configuration/mode và gán lại elementId đích. Apply group chụp tập ID được chọn tại thời điểm thao tác.
- Section/group operation được resolve về stable element IDs, không nhân bản nội dung.

## Typography

- Tái sử dụng `CineLoveNodeOverride` cho text và thuộc tính chữ hiện có. Bổ sung `fontStyle`, `textDecoration`, `textTransform`, `textShadow`.
- Metadata mặc định lấy trước mọi auto-fit/collision mutation, lưu family/weight/style/size/spacing/lineHeight/align/textTransform/decoration/shadow và opacity.
- Field thiếu có nghĩa kế thừa. Không tạo override cho thuộc tính chỉ vì thay text.
- Layout fitting lưu là kết quả dẫn xuất theo content/font/viewport, không làm mất kiểu gốc. Chỉ đo sau readiness xác định.

## FontDefinition

- `fontId`, `cssAliases`, `internalFamily`, `faces`, `unicodeCoverage`, `templateIds`, `styleGroups`. Mỗi face gắn file URL/checksum với CSS alias, weight/range, style, unicode-range/subset và variable axes của chính file đó.
- Provenance gồm archive/path/checksum. `rightsStatus` gồm evidenced, unknown, restricted/non-redistributable và tài liệu liên quan nếu có. File có chứng cứ cấm phân phối được loại khỏi public release package. Unknown được ghi provenance để review trước release, không ngăn local audit của file người dùng cung cấp.
- Giữ source C42 weight 500 dù binary Carlytte khai báo 400. Registry ghi face descriptor đúng file, browser nearest/synthetic policy và kết quả render được xác minh. Không tự đổi source weight thành 400 để khớp descriptor.
- Loading state gồm unregistered/loading/ready/failed. Glyph coverage được ghi riêng theo probe và source, không suy browser ready từ cmap.
- Chỉ tải face cần bởi template hoặc lựa chọn font hiện tại. Weight/style picker căn cứ face thực tế.

## PageRecord và PublishedSnapshot

- Mở rộng record hiện tại bằng `schemaVersion`, `templateVersion`, `source`, `animationOverrides`, `publishedAnimationOverrides` hoặc envelope snapshot tương đương.
- Duy trì revision/backup/draft/published designState hiện có. Snapshot bao gồm sourceTemplateId, templateVersion, designState, animationOverrides, settings và revision đã duyệt.
- Decoder hỗ trợ envelope hiện tại `engine: CINELOVE_CANVAS_V1` cùng envelope có version mới. Legacy page animationPreset được giữ semantics cho đến khi user reset/chỉnh chủ động. Per-element explicit choice có ưu tiên hơn legacy page setting.
- Record thiếu animation fields kế thừa source. Phiên bản không hỗ trợ phải có trạng thái lỗi đọc được và giữ nguyên dữ liệu đầu vào để có thể khôi phục.
- Autosave retry không tăng published revision hoặc báo savedToBackend khi API thất bại. Xuất bản chụp snapshot duy nhất từ revision được duyệt.

## RenderSession

- `sessionId`, mode, source adapter, draft/snapshot input, scroll root, font readiness, animation/timeline handles, auto-scroll owner.
- State gồm created → preparing → ready → playing/paused → disposed. Preparing bao gồm font đăng ký/tải hoặc fallback được xác nhận.
- Restart tạo/reset session có cùng snapshot, scroll đầu và source opening state. Dispose idempotent, hủy observer/frame/timer/timeline/listener.
- Mỗi frame giữ layout transform riêng với animation transform. Preview/editor/published dùng chung resolver và session API.

## VerificationResult

- Template ID/source/version, viewport và kích thước card thực, mode, scenario, status pass/fail/blocked, evidence path, expected/actual, font states, lỗi runtime và ngày chạy.
- Mỗi template có danh sách scenario và status tổng. Blocked cần nêu asset/adapter/phụ thuộc cụ thể. Chỉ pass khi các scenario bắt buộc có bằng chứng.
- Baseline catalog 277 mẫu. Count khi chạy lấy từ catalog để phát hiện mẫu mới/thay đổi.
