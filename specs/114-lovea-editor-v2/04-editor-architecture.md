# Kiến trúc

```mermaid
flowchart LR
  UI[Editor form / Canvas] --> DOC[Document + transaction history]
  DOC --> LOCAL[Account-scoped local drafts / backups]
  DOC --> QUEUE[Per-page save queue]
  QUEUE --> API[Authenticated invitation API]
  API --> DRAFT[Private draft + revision + optimistic lock]
  DRAFT --> CHECK[Ownership / entitlement / manifest / media validation]
  CHECK --> PUB[Explicit publish snapshot]
  PUB --> VIEW[Public slug renderer]
  SOURCE[Original template HTML / fonts / motion] --> UI
  SOURCE --> VIEW
  MANIFEST[shared/editor-manifests] --> UI
  MANIFEST --> CHECK
```

Frontend vẫn dùng renderer của mẫu thật. `cineLoveCanvasBridge` dùng chung cho áp dụng override trong editor/preview/public. `editorHistory`, `editorEvents`, `editorMedia`, `editorStorage`, `editorValidation` và các component mới tách các trách nhiệm V2 khỏi page; page cũ còn lớn và còn việc tách tiếp.

Manifest có một nguồn tại `THIEP_CUOI_ONL/shared/editor-manifests`. Vite phục vụ/copy vào bản build; Maven đóng gói cùng JSON vào classpath. Backend chỉ đồng bộ hai cột metadata, không sửa tài nguyên hoặc nội dung template.

Các module đã tách thêm: `editorCloudRecord` kiểm tra/đọc document máy chủ; `EditorCloudHistory`/`EditorCloudConflict` xử lý lịch sử và đối chiếu; `EditorEngagementPanel`/`PublicInvitationEngagement` nối phản hồi thật; `publishedEngagement` chuyển form gốc sang API; `nodeMotionRuntime`/`EditorNativeMediaControls` giữ chuyển động/clock/video gốc; `editorTextOverflow` đo chữ lúc người dùng mở kiểm tra xuất bản.

CAS của backend là ranh giới cuối. `localWriterId` chỉ nằm ở kho nháp trên thiết bị; không công bố. Queue theo document/token giữ acknowledgement riêng trong từng tab. Không nâng `serverRevision` của một nhánh bằng acknowledgement lấy từ localStorage của tab khác. Khi nhánh khác sắp bị thay trong kho cục bộ, tạo recovery backup trước; nếu không ghi được backup thì giữ nguyên dữ liệu đang lưu và báo lỗi.

Renderer công khai phân biệt document Canvas với định dạng structured của editor cũ. Canvas V2 luôn dùng source thật; structured cũ dùng viewer tương ứng với định dạng đã lưu. Document engine lạ hiện trạng thái không tương thích; không hiển thị một bản demo thay thế và không sửa dữ liệu.
