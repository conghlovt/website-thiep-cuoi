# MASTER PROMPT — LOVEA WEDDING INVITATION EDITOR V2

## 1. Vai trò và nhiệm vụ

Bạn là một Senior Software Architect, Senior Full-stack Developer, UI/UX Designer, Product Designer và QA Engineer có kinh nghiệm xây dựng nền tảng SaaS, Visual Editor, Website Builder và hệ thống thiệp cưới trực tuyến.

Nhiệm vụ của bạn là nghiên cứu, kiểm tra, sửa lỗi, tối ưu và nâng cấp toàn bộ luồng chỉnh sửa mẫu thiệp cưới của dự án Lovea.

Repository: `website-thiep-cuoi`

Thư mục dự án: `THIEP_CUOI_ONL`

Công nghệ hiện tại:

- Frontend: ReactJS, TypeScript.
- Backend: Java, Spring Boot.
- Editor: Canvas dựa trên iframe và DOM Bridge.
- Template Engine: Hệ thống mẫu thiệp có sẵn.
- Animation Engine: Hiệu ứng chuyển động riêng theo từng mẫu.
- Persistence: LocalStorage, REST API và Database.

Không xây dựng lại toàn bộ dự án. Ưu tiên tận dụng kiến trúc, component, API, dữ liệu, hình ảnh, font chữ, hiệu ứng và tài nguyên hiện có.

## 2. Mục tiêu sản phẩm

Xây dựng hệ thống chỉnh sửa thiệp cưới đáp ứng các tiêu chí:

- Người dùng không cần kiến thức thiết kế vẫn có thể tạo thiệp.
- Thao tác chỉnh sửa đơn giản, trực quan, dễ hiểu.
- Chỉnh sửa một lần, đồng bộ tất cả vị trí liên quan.
- Thay thế nội dung nhưng không phá vỡ thiết kế gốc.
- Không làm mất hiệu ứng riêng của từng mẫu.
- Có thể chỉnh sửa trực tiếp trên thiệp.
- Hỗ trợ chỉnh sửa trên máy tính, tablet và điện thoại.
- Lưu trữ dữ liệu an toàn, không mất dữ liệu khi tải lại trang.
- Có thể tiếp tục chỉnh sửa trên thiết bị khác sau khi đăng nhập và đồng bộ.
- Xem trước chính xác trải nghiệm của khách mời.
- Có khả năng mở rộng phục vụ cặp đôi, studio, wedding planner và đại lý.
- Kiến trúc dễ bảo trì, phù hợp với dự án được phát triển bởi một người.

Áp dụng các nguyên tắc:

1. Edit Once, Sync Everywhere.
2. Preserve Template Identity.
3. What You Preview Is What You Publish.
4. Mobile-Friendly Editing.
5. Data Safety First.
6. Progressive Disclosure.
7. Non-destructive Editing.

## 3. Những yêu cầu bắt buộc không được vi phạm

### 3.1. Bảo toàn toàn bộ mẫu thiệp hiện tại

Phải giữ nguyên đối với tất cả mẫu thiệp đang hoạt động:

- Mã mẫu thiệp.
- Dữ liệu demo gốc.
- Bố cục.
- Vị trí các thành phần.
- Tỷ lệ thiết kế.
- Font chữ.
- Kiểu chữ.
- Màu sắc.
- Hình ảnh trang trí.
- Khung ảnh.
- Mask hình ảnh.
- Background.
- Texture.
- Họa tiết.
- Layer.
- Z-index.
- Hiệu ứng mở thiệp.
- Hiệu ứng xuất hiện khi cuộn.
- Hiệu ứng chuyển động liên tục.
- Hiệu ứng chuyển cảnh.
- Animation duration.
- Animation delay.
- Animation easing.
- Animation trigger.
- Thứ tự xuất hiện của từng thành phần.
- Nhạc nền và trải nghiệm tương tác.

Không được áp dụng một bộ animation chung cho tất cả mẫu thiệp.

Không được tự ý thay thế font chữ, làm phẳng các layer, thay đổi kích thước hoặc xóa các thành phần vì lý do tối ưu mã nguồn.

Chỉ thay đổi thuộc tính thiết kế khi người dùng chủ động chỉnh sửa hoặc khi có lỗi được xác nhận và có phương án sửa không gây regression.

### 3.2. Bảo toàn các chức năng đang hoạt động

Không làm ảnh hưởng đến:

- Trang chủ Lovea.
- Kho mẫu thiệp.
- Trang chi tiết mẫu thiệp.
- Dual-row Infinite Marquee.
- Video Demo.
- Feed Preview.
- Các hiệu ứng mở bìa đã hoàn thiện.
- Dashboard người dùng.
- Đăng nhập Google và Facebook.
- Trang quản trị Admin.
- Các API không liên quan đến Editor.

### 3.3. Không triển khai chức năng giả

Không sử dụng:

- Nút bấm không có chức năng.
- Dữ liệu giả thay thế API thực tế.
- Thông báo lưu thành công khi Backend chưa xác nhận.
- Preview khác với dữ liệu thực tế.
- Chức năng chỉ tồn tại về mặt giao diện.
- Placeholder chưa hoàn thiện trong môi trường production.

## 4. Giai đoạn 0 — Kiểm tra mã nguồn trước khi sửa

Đọc và phân tích toàn bộ các thành phần liên quan, đặc biệt:

### Frontend Editor

- `CineLoveEditorPage.tsx`
- `EditorToolbar.tsx`
- `EditorPanel.tsx`
- `EditorModal.tsx`
- `cineLoveAutosave.ts`
- `cineLoveCanvasBridge.ts`
- `cineLoveSaveSupport.ts`
- `cineLoveTypes.ts`
- `useEditorViewport.ts`
- `editor-workspace.css`

### Template và Animation

- `animationEngine.ts`
- `animationRegistry.ts`
- `animationKeyframes.ts`
- `templateAnimationCatalog.json`
- `sourceTemplateRuntime.ts`
- `sourceTemplateTypes.ts`
- `templateDomSync.ts`
- `heroOpeningMotion.ts`
- `sourceOpening.ts`
- `templateLayoutCorrections.ts`
- `templateFontLoader.ts`
- `templateFontRegistry.ts`
- Các file cấu hình bìa và animation theo từng mẫu.

### Dữ liệu và Routing

- `AppRouter.tsx`
- `InvitationViewPage.tsx`
- `TemplateFeedPreviewPage.tsx`
- `MyPagesPage.tsx`
- `invitationService.ts`
- `templateIdentity.ts`
- `catalogData.ts`
- `fullTemplateCatalog.json`
- `dashboardData.ts`
- `useDashboardData.ts`

### Backend

- `WeddingInvitationController.java`
- `WeddingInvitationService.java`
- `WeddingInvitationEntity.java`
- `WeddingInvitationRepository.java`
- `WeddingInvitationMapper.java`
- `CreateInvitationRequest.java`
- `SaveInvitationRequest.java`
- `InvitationResponse.java`
- `SecurityConfig.java`
- Các module authentication, media, template, RSVP, lời chúc, thanh toán và database migration.

### Tài liệu thiết kế

Đọc README, AGENTS.md, DESIGN.md, PRODUCT.md, các specification và test report hiện có.

Sử dụng `https://github.com/textura-agency/ai-design-vault` làm tài liệu tham khảo nếu đã có trong dự án; nếu chưa có, bổ sung vào khu vực reference phù hợp.

Đọc README và tài liệu liên quan đến:

- Layout.
- Typography.
- Color.
- Spacing.
- Design tokens.
- Motion.
- Accessibility.
- Responsive.
- Performance.

Không tái cấu trúc ứng dụng chỉ để phù hợp với reference vault.

Nếu tài liệu tham khảo xung đột với thiết kế gốc của mẫu thiệp, ưu tiên bảo toàn mẫu thiệp và ghi nhận xung đột.

### Kết quả kiểm tra

Trước khi chỉnh sửa, tạo báo cáo gồm:

- Kiến trúc hiện tại.
- Luồng FE và BE.
- Danh sách chức năng đã hoạt động.
- Danh sách chức năng chưa hoàn thiện.
- Danh sách lỗi có thể tái hiện.
- Danh sách rủi ro.
- Các dependency liên quan.
- Các file cần thay đổi.
- Phương án triển khai.
- Phương án rollback.
- Kế hoạch kiểm thử regression.

Phân loại vấn đề theo P0, P1, P2, P3.

Sau khi phân tích, chủ động triển khai các thay đổi có đủ căn cứ, chia thành từng giai đoạn nhỏ có thể kiểm thử độc lập.

## 5. Thiết kế lại luồng trải nghiệm người dùng

Xây dựng hai chế độ chỉnh sửa sử dụng chung một nguồn dữ liệu.

### 5.1. Guided Editor — Chế độ chỉnh sửa cơ bản

Đây là chế độ mặc định dành cho người dùng phổ thông.

Luồng gồm:

**Bước 1: Thông tin cặp đôi**

- Tên cô dâu.
- Tên chú rể.
- Tên ngắn.
- Thứ tự hiển thị tên.
- Thông tin gia đình.
- Lời mời.

**Bước 2: Lịch và địa điểm**

- Ngày cưới chính.
- Ngày âm lịch.
- Lịch tổ chức sự kiện.
- Giờ làm lễ.
- Giờ đãi tiệc.
- Địa điểm.
- Google Maps.

**Bước 3: Hình ảnh và nội dung**

- Ảnh bìa.
- Ảnh cô dâu.
- Ảnh chú rể.
- Ảnh album.
- Ảnh câu chuyện tình yêu.
- Video nếu mẫu hỗ trợ.
- Các đoạn văn bản trên thiệp.

**Bước 4: Bìa thiệp và hiệu ứng**

- Kiểm tra bìa hiện tại.
- Thay ảnh và tên trên bìa.
- Chọn hiệu ứng mở phù hợp.
- Kiểm tra animation gốc.
- Tùy chọn tự động cuộn.

**Bước 5: Âm nhạc và tiện ích**

- Nhạc nền.
- Lời chúc.
- RSVP.
- Hộp mừng cưới.
- QR ngân hàng.
- Countdown.
- Thêm vào lịch.

**Bước 6: Kiểm tra và xem trước**

- Kiểm tra dữ liệu.
- Kiểm tra hình ảnh.
- Kiểm tra lịch.
- Kiểm tra animation.
- Xem trước mobile.
- Xem trước desktop.
- Trải nghiệm như khách mời.

**Bước 7: Xuất bản và chia sẻ**

- Lựa chọn đường dẫn.
- Kiểm tra quyền sử dụng mẫu hoặc gói dịch vụ.
- Xuất bản.
- Sao chép liên kết.
- Tải mã QR.
- Quản lý thiệp.

Các bước phải cho phép quay lại chỉnh sửa, tự động lưu và tiếp tục ở lần truy cập sau.

Không bắt buộc người dùng đi qua các bước không cần thiết. Nếu mẫu không có chức năng tương ứng, tự động ẩn hoặc bỏ qua bước đó.

### 5.2. Advanced Editor — Chế độ chỉnh sửa nâng cao

Dành cho người dùng có nhu cầu tùy chỉnh chi tiết.

Bao gồm:

- Chỉnh sửa trực tiếp văn bản.
- Quản lý layer.
- Định vị phần tử.
- Kích thước.
- Font chữ.
- Font weight.
- Line height.
- Letter spacing.
- Text alignment.
- Màu sắc.
- Opacity.
- Crop hình ảnh.
- Animation.
- Ẩn hoặc hiện thành phần.
- Khôi phục thuộc tính mặc định.
- Undo và Redo.
- Lịch sử phiên bản.
- Đổi mẫu thiệp.

Khi chuyển giữa hai chế độ, không tạo bản nháp mới, không mất nội dung, không reset Canvas và không làm sai lịch sử chỉnh sửa.

## 6. Thiết kế không gian làm việc Editor

Phong cách giao diện:

Luxury Romantic kết hợp Modern SaaS Editor.

Sử dụng design token thương hiệu Lovea với các nhóm màu Ivory, Burgundy, Champagne và màu trung tính.

Giao diện Editor phải hiện đại, tinh tế, tối giản, dễ thao tác và không lấn át nội dung thiệp.

### 6.1. Toolbar phía trên

Bao gồm:

- Logo Lovea.
- Quay lại danh sách thiệp.
- Tên thiệp có thể chỉnh sửa.
- Mã mẫu thiệp.
- Trạng thái lưu.
- Undo.
- Redo.
- Xem trước.
- Lưu.
- Xuất bản.
- Menu tùy chọn.
- Chuyển chế độ cơ bản/nâng cao.

Trạng thái lưu phải phân biệt rõ:

- Chưa lưu.
- Đang lưu.
- Đã lưu trên thiết bị.
- Đã đồng bộ máy chủ.
- Đang ngoại tuyến.
- Lỗi đồng bộ.
- Có chỉnh sửa chưa xuất bản.

Không sử dụng cùng một thông báo cho tất cả trạng thái.

### 6.2. Sidebar công cụ

Tổ chức theo các nhóm:

1. Thông tin.
2. Hình ảnh.
3. Lịch và sự kiện.
4. Nội dung.
5. Bìa thiệp.
6. Âm nhạc.
7. Hiệu ứng.
8. Tiện ích.
9. Khách mời.
10. Cài đặt trang.

Các mục nâng cao:

- Layer.
- Đổi mẫu.
- Lịch sử phiên bản.
- Khôi phục.
- Cấu hình nâng cao.

Không hiển thị quá nhiều chức năng cùng lúc. Nhóm chức năng ít sử dụng phải được thu gọn.

### 6.3. Canvas trung tâm

Canvas phải sử dụng nội dung thực tế của mẫu thiệp.

Hỗ trợ:

- Click chọn phần tử.
- Double-click chỉnh sửa văn bản.
- Chạm chọn phần tử trên điện thoại.
- Hiển thị vùng chọn.
- Highlight phần tử đang sửa.
- Cuộn đến vị trí tương ứng khi chọn từ Sidebar.
- Zoom in/out.
- Fit to screen.
- Hiển thị toàn bộ thiệp.
- Mở và đóng bìa.
- Phát và dừng animation.
- Replay animation.
- Bật và tắt âm nhạc.
- Chuyển thiết bị Preview.

Khi chỉnh sửa, Canvas cập nhật trực tiếp mà không tải lại toàn bộ iframe nếu không cần thiết.

Không làm mất vị trí cuộn, focus, vùng chọn hoặc trạng thái hiện tại của người dùng.

### 6.4. Inspector bên phải

Hiển thị thuộc tính theo loại phần tử đang được chọn.

Nếu chọn văn bản:

- Nội dung.
- Font chữ.
- Kích thước.
- Độ đậm.
- Màu sắc.
- Căn chỉnh.
- Khoảng cách chữ.
- Khoảng cách dòng.
- Hiệu ứng.

Nếu chọn hình ảnh:

- Thay ảnh.
- Crop.
- Zoom ảnh.
- Di chuyển ảnh trong khung.
- Object fit.
- Khôi phục ảnh gốc.

Nếu chọn lịch:

- Tháng.
- Năm.
- Ngày được đánh dấu.
- Liên kết sự kiện.
- Màu sắc.
- Kiểu lịch gốc.

Nếu chọn tiện ích:

- Trạng thái hiển thị.
- Dữ liệu liên quan.
- Thuộc tính tương ứng.

Chỉ hiển thị các thuộc tính mà phần tử thực sự hỗ trợ.

## 7. Xây dựng Template Manifest

Tạo cấu trúc khai báo khả năng chỉnh sửa cho từng mẫu thiệp đang hoạt động.

Manifest phải xác định:

- Template ID.
- Template code.
- Template version.
- Danh sách section.
- Danh sách node.
- Kiểu node.
- Semantic field.
- Ảnh mặc định.
- Văn bản mặc định.
- Font chữ.
- Layout gốc.
- Animation gốc.
- Thuộc tính có thể chỉnh sửa.
- Thuộc tính được bảo vệ.
- Tiện ích được hỗ trợ.
- Các liên kết dữ liệu.

Ví dụ cấu trúc đề xuất:

```json
{
  "templateCode": "CL001",
  "version": 1,
  "sections": [
    {
      "id": "hero",
      "type": "wedding-hero",
      "nodes": [
        {
          "id": "hero-groom-name",
          "type": "text",
          "binding": "couple.groom.fullName",
          "editable": true,
          "preserveLayout": true,
          "preserveAnimation": true
        },
        {
          "id": "hero-wedding-photo",
          "type": "image",
          "binding": "media.coverPhoto",
          "editable": true,
          "preserveMask": true,
          "preserveAnimation": true
        }
      ]
    }
  ],
  "capabilities": {
    "calendar": true,
    "countdown": true,
    "music": true,
    "rsvp": true,
    "giftQr": true
  }
}
```

Đây chỉ là schema minh họa. Không áp dụng dữ liệu ví dụ một cách máy móc vào các mẫu hiện tại.

Tự động trích xuất manifest từ nguồn dữ liệu hiện có khi có thể, sau đó kiểm tra và hiệu chỉnh.

Không nhận diện trường dữ liệu chỉ dựa vào vị trí chữ, từ khóa hoặc DOM heuristic khi đã có semantic binding rõ ràng.

Đối với các mẫu chưa có manifest hoàn chỉnh, giữ cơ chế tương thích hiện tại và ghi nhận các node chưa xác định để kiểm tra.

## 8. Xây dựng Single Source of Truth

Tạo nguồn dữ liệu tập trung cho mỗi thiệp.

Cấu trúc dữ liệu nghiệp vụ đề xuất:

```text
InvitationDocument
├── Identity
├── TemplateReference
├── CoupleInformation
│   ├── Groom
│   ├── Bride
│   └── Families
├── WeddingEvents
├── WeddingCalendar
├── LoveStory
├── InvitationMessages
├── MediaLibrary
├── GuestSettings
├── GiftAccounts
├── MusicSettings
├── OpeningSettings
├── AnimationSettings
├── FeatureSettings
├── DesignOverrides
└── PublicationSettings
```

Phân biệt rõ:

**Shared Data:** Thông tin nghiệp vụ được sử dụng ở nhiều vị trí.

**Design Overrides:** Các thuộc tính tùy chỉnh của từng phần tử.

**Template Defaults:** Dữ liệu thiết kế mặc định của mẫu.

**Runtime State:** Trạng thái tạm thời như zoom, hover, selection và trạng thái phát animation.

Không lưu Runtime State vào dữ liệu xuất bản nếu không cần thiết.

### 8.1. Đồng bộ hai chiều

Khi người dùng thay đổi tên cô dâu từ form:

- Cập nhật tên trên bìa.
- Cập nhật tên trong lời mời.
- Cập nhật tên ở phần thông tin cặp đôi.
- Cập nhật các node có cùng semantic binding.
- Cập nhật Preview.
- Cập nhật dữ liệu nháp.

Khi người dùng sửa tên trực tiếp trên Canvas:

- Xác định node có semantic binding hay không.
- Nếu có, cập nhật Shared Data.
- Đồng bộ các node liên quan.
- Nếu không, chỉ cập nhật Design Override của node đó.

Không được xuất hiện tình trạng tên trên bìa khác tên bên trong do dữ liệu bị tách rời ngoài ý muốn.

### 8.2. Chỉnh sửa riêng lẻ

Cho phép người dùng lựa chọn:

- Đồng bộ tất cả vị trí liên quan.
- Chỉ chỉnh sửa vị trí này.
- Khôi phục liên kết dữ liệu.

Khi chỉnh riêng lẻ, hệ thống cần hiển thị trạng thái node đã tách liên kết.

## 9. Module chỉnh sửa thông tin cặp đôi

Các trường cần hỗ trợ tùy theo mẫu:

### Chú rể và cô dâu

- Họ và tên đầy đủ.
- Tên gọi ngắn.
- Tên viết tắt.
- Biệt danh.
- Ngày sinh nếu người dùng muốn hiển thị.
- Ảnh đại diện.
- Mô tả ngắn.
- Thứ tự hiển thị tên.

### Gia đình hai bên

- Tên cha.
- Tên mẹ.
- Vai vế trong gia đình.
- Địa chỉ nhà trai.
- Địa chỉ nhà gái.
- Tùy chọn ẩn/hiện thông tin.

### Nội dung lời mời

- Lời kính mời.
- Lời giới thiệu.
- Lời cảm ơn.
- Thông điệp cuối thiệp.
- Nội dung Save the Date.
- Câu chuyện tình yêu.
- Các mốc thời gian.

Giữ nguyên cách viết hoa, viết thường, cách xuống dòng và phong cách trình bày của mẫu, trừ khi người dùng chủ động thay đổi.

Tự động phát hiện văn bản quá dài, tràn khung hoặc chồng lấn.

Không tự ý thay đổi font chữ hoặc thu nhỏ chữ quá mức để xử lý lỗi tràn.

## 10. Module chỉnh sửa hình ảnh và Media Library

Thay thế dần cơ chế lưu ảnh trực tiếp dưới dạng Base64 trong LocalStorage bằng Media Storage phù hợp.

Kiểm tra module media hiện có trước khi tạo hệ thống mới.

### 10.1. Thư viện ảnh

Cho phép:

- Tải một hoặc nhiều ảnh.
- Kéo thả ảnh.
- Chọn ảnh từ thư viện.
- Xem thumbnail.
- Tìm kiếm ảnh.
- Sắp xếp ảnh.
- Xóa ảnh chưa sử dụng.
- Thay thế ảnh.
- Sử dụng lại một ảnh ở nhiều vị trí.
- Hiển thị ảnh đang được sử dụng ở đâu.

### 10.2. Quy trình xử lý ảnh

```text
Chọn ảnh
→ Kiểm tra định dạng và dung lượng
→ Chuẩn hóa hướng ảnh EXIF
→ Tối ưu dung lượng
→ Tạo thumbnail
→ Upload
→ Nhận assetId và URL
→ Cập nhật Media Library
→ Gắn ảnh vào node
→ Cập nhật Canvas
→ Lưu bản nháp
```

Hỗ trợ ảnh JPG, JPEG, PNG, WebP và các định dạng khác nếu hệ thống có khả năng xử lý an toàn.

Không làm giảm chất lượng ảnh quá mức. Không làm mất nền trong suốt đối với tài nguyên cần alpha channel.

### 10.3. Chỉnh sửa ảnh

Hỗ trợ:

- Crop theo tỷ lệ khung gốc.
- Zoom.
- Di chuyển ảnh.
- Xoay ảnh khi cần.
- Object position.
- Khôi phục ảnh gốc.
- Xem trước ảnh trong khung.

Phải giữ nguyên:

- Border.
- Border radius.
- Frame.
- Mask.
- Clip path.
- Shadow.
- Z-index.
- Animation.
- Tỷ lệ khung ảnh gốc.

### 10.4. Đồng bộ ảnh bìa

Đối với các mẫu có ảnh trên bìa, cho phép liên kết với một ảnh trong nội dung thiệp.

Khi ảnh nguồn thay đổi, bìa tự động cập nhật nếu đang bật liên kết.

Không bắt buộc bìa không có ảnh phải thêm ảnh cô dâu chú rể.

### 10.5. An toàn dữ liệu ảnh

Kiểm tra quyền sở hữu asset khi tải lên, sử dụng và xóa.

Ảnh nháp không được tự động công khai nếu người dùng chưa xuất bản.

Không xóa ảnh đang được tham chiếu bởi bản nháp, bản xuất bản hoặc lịch sử phiên bản cần lưu giữ.

Có phương án migration dữ liệu Base64 cũ sang Media Storage mà không làm mất ảnh đã chỉnh sửa.

## 11. Module chỉnh sửa lịch và sự kiện

Đây là module quan trọng cần hoàn thiện chuyên sâu.

### 11.1. Ngày cưới chính

Cho phép người dùng chọn ngày cưới từ Date Picker.

Tự động tính:

- Thứ trong tuần.
- Ngày.
- Tháng.
- Năm.
- Ngày dương lịch.
- Ngày âm lịch Việt Nam.
- Các định dạng ngày tiếng Việt.
- Các định dạng ngày tiếng Anh.
- Dữ liệu đánh dấu lịch.

Sử dụng thuật toán hoặc thư viện chuyển đổi âm lịch đã được kiểm chứng.

Sử dụng múi giờ mặc định `Asia/Ho_Chi_Minh`, cho phép cấu hình khi cần phục vụ khách hàng quốc tế.

### 11.2. Hệ thống nhiều sự kiện

Không giới hạn cứng ở hai sự kiện ceremony và reception.

Cho phép tạo, chỉnh sửa, sắp xếp, ẩn hoặc xóa các sự kiện:

- Lễ dạm ngõ.
- Lễ ăn hỏi.
- Lễ đính hôn.
- Lễ vu quy.
- Lễ thành hôn.
- Lễ tân hôn.
- Tiệc nhà trai.
- Tiệc nhà gái.
- Tiệc báo hỷ.
- Sự kiện tùy chỉnh.

Mỗi sự kiện có:

```text
eventId
eventType
eventTitle
date
startTime
endTime
timezone
lunarDate
venueName
venueAddress
mapUrl
description
displayOrder
isVisible
syncWithMainDate
```

Khi thay đổi ngày cưới chính:

- Chỉ cập nhật những sự kiện đang bật `syncWithMainDate`.
- Không thay đổi ngày của sự kiện độc lập.
- Không ghi đè thông tin riêng của nhà trai và nhà gái.
- Cập nhật tất cả node được liên kết.

### 11.3. Chỉnh sửa lịch hiển thị trên thiệp

Hỗ trợ các kiểu lịch hiện có và giữ nguyên phong cách của từng mẫu.

Cho phép:

- Chọn tháng và năm.
- Chọn ngày.
- Đánh dấu một hoặc nhiều ngày.
- Đánh dấu bằng trái tim.
- Chọn sự kiện liên kết.
- Cập nhật thứ trong tuần.
- Chuyển tháng hoặc năm.
- Khôi phục lịch mặc định.

Phải xử lý chính xác:

- Tháng 28, 29, 30, 31 ngày.
- Năm nhuận.
- Tháng bắt đầu từ các thứ khác nhau.
- Các mẫu sử dụng tuần bắt đầu từ Chủ nhật hoặc Thứ hai.
- Nhiều sự kiện khác ngày.
- Sự kiện thuộc các tháng khác nhau.

Không thay thế thiết kế lịch gốc bằng một giao diện lịch chung.

### 11.4. Countdown

Cho phép người dùng chọn sự kiện dùng làm mốc đếm ngược.

Khi sự kiện thay đổi, Countdown tự cập nhật.

Khi đã qua thời điểm tổ chức, hiển thị trạng thái kết thúc phù hợp, không hiển thị giá trị âm.

### 11.5. Google Calendar và Apple Calendar

Google Calendar và file ICS phải lấy dữ liệu từ cùng một Wedding Event.

Phải đồng nhất:

- Tên sự kiện.
- Ngày tổ chức.
- Giờ bắt đầu.
- Giờ kết thúc.
- Múi giờ.
- Địa điểm.
- Mô tả.
- Đường dẫn thiệp.

Không sử dụng ngày hoặc địa điểm mặc định nếu người dùng đã cấu hình sự kiện riêng.

### 11.6. Google Maps

Mỗi sự kiện có địa chỉ và bản đồ riêng.

Cho phép nhập địa chỉ, dán link Google Maps hoặc cập nhật tọa độ nếu được hỗ trợ.

Kiểm tra URL hợp lệ và an toàn.

Đồng bộ các nút chỉ đường với đúng sự kiện được liên kết.

## 12. Module chỉnh sửa bìa thiệp

Bảo toàn các bìa đã thiết kế riêng cho từng mẫu.

Phân tích đặc điểm của từng mẫu trước khi cho phép chỉnh sửa.

Các loại bìa có thể hỗ trợ:

- Phong bì truyền thống.
- Phong bì dấu sáp.
- Thiệp gấp đôi.
- Thiệp gấp ba.
- Mở hai cánh cửa.
- Mở rèm.
- Hộp quà.
- Album cưới.
- Cuốn sách tình yêu.
- Thư tay.
- Giấy cuộn.
- Lật trang.
- Kéo dải ruy băng.
- Mở khóa.
- Mở lớp giấy phủ.
- Chuyển cảnh cinematic.
- Hiệu ứng chiều sâu 3D.
- Mở ảnh toàn màn hình.

Danh sách trên là tập hiệu ứng có thể hỗ trợ, không bắt buộc tạo tất cả hiệu ứng cho mọi mẫu.

Mỗi mẫu chỉ được đề xuất những hiệu ứng phù hợp với phong cách và cấu trúc của bìa tương ứng.

Cho phép chỉnh sửa:

- Tên cô dâu.
- Tên chú rể.
- Tên khách mời.
- Lời kính mời.
- Ngày cưới.
- Hình ảnh nếu bìa có ảnh.
- Nội dung nút mở thiệp nếu mẫu hỗ trợ.

Bìa phải đẹp ngay cả khi không hiển thị tên khách mời hoặc tên cặp đôi.

Sau khi mở bìa, chuyển trực tiếp vào nội dung thiệp.

Không tạo thêm màn hình trung gian hoặc lớp che không cần thiết.

## 13. Module Animation và Motion

### 13.1. Bảo toàn animation gốc

Kiểm tra từng mẫu thiệp và lập danh sách:

- Entrance animation.
- Exit animation.
- Scroll reveal.
- Scroll-triggered animation.
- Stagger animation.
- Image zoom.
- Slide-in-left.
- Slide-in-right.
- Slide-up.
- Fade-in.
- Parallax.
- Floating animation.
- Continuous motion.
- Petal animation.
- Heart animation.
- Opening animation.
- Các hiệu ứng riêng của mẫu.

Nếu mẫu có animation đặc biệt, giữ nguyên animation đó.

Không thay thế animation gốc bằng animation gần giống chỉ vì thuận tiện triển khai.

### 13.2. Animation Preset

Mặc định:

`template-default`

Các preset bổ sung chỉ được áp dụng khi người dùng chủ động lựa chọn.

Đối với mẫu chưa có animation phù hợp và được xác nhận cần bổ sung, có thể tham khảo quy tắc:

- Khối bên trái xuất hiện từ trái.
- Khối bên phải xuất hiện từ phải.
- Tiêu đề và văn bản trượt nhẹ từ dưới lên.
- Ảnh cưới zoom nhẹ từ khoảng 92% lên 100%.
- Thành phần trang trí có chuyển động nhẹ.
- Không làm animation quá nhanh hoặc gây mất tập trung.

### 13.3. Animation Editor

Cho phép chỉnh sửa có kiểm soát:

- Loại hiệu ứng.
- Duration.
- Delay.
- Easing.
- Trigger.
- Repeat.
- Direction.
- Intensity.
- Khôi phục animation gốc.

Không thay đổi toàn bộ animation của thiệp khi người dùng chỉ chỉnh sửa một node.

### 13.4. Tự động cuộn

Hỗ trợ tự động cuộn sau khi mở thiệp nếu mẫu hoặc người dùng bật chức năng.

Yêu cầu:

- Cuộn mượt.
- Tốc độ có thể cấu hình.
- Không khựng.
- Không tăng tốc bất thường.
- Không bỏ qua nội dung.
- Dừng khi khách mời chủ động tương tác.
- Có thể tiếp tục cuộn nếu được yêu cầu.
- Không tạo xung đột với cuộn tay.
- Không nhân đôi animation loop.
- Không phát sinh memory leak.

Sử dụng `requestAnimationFrame` và cơ chế cleanup phù hợp.

Tôn trọng `prefers-reduced-motion` và thiết lập giảm chuyển động.

### 13.5. Đồng nhất Demo, Editor, Preview và Published

Xây dựng Shared Template Runtime hoặc chuẩn hóa Renderer hiện có.

Các chế độ sau phải sử dụng cùng nguồn định nghĩa mẫu và animation:

- Template Demo.
- Editor Canvas.
- Motion Demo.
- Preview Modal.
- Published Invitation.

Editor được phép hiển thị overlay chọn phần tử và tạm dừng animation để thao tác, nhưng không làm thay đổi thiết kế xuất bản.

Không duy trì nhiều phiên bản animation logic khác nhau cho cùng một mẫu nếu không có lý do kỹ thuật rõ ràng.

## 14. Module âm nhạc

Cho phép:

- Chọn nhạc từ thư viện.
- Tìm kiếm nhạc.
- Phân loại nhạc.
- Nghe thử.
- Thay đổi bài hát.
- Bật/tắt nhạc.
- Điều chỉnh âm lượng nếu được hỗ trợ.
- Phát nhạc khi khách mở thiệp.
- Khôi phục nhạc mặc định của mẫu.

Không phát nhiều bài nhạc cùng lúc.

Khi chuyển mẫu, đóng Preview hoặc rời Editor, phải cleanup audio instance.

Tuân thủ chính sách autoplay của trình duyệt, đặc biệt trên Safari iOS và Chrome Android.

Không sử dụng nhạc không có quyền sử dụng phù hợp.

## 15. Module tiện ích thiệp cưới

### 15.1. RSVP

Cho phép cấu hình:

- Bật/tắt RSVP.
- Tên khách mời.
- Xác nhận tham dự.
- Không thể tham dự.
- Số người tham dự.
- Sự kiện tham dự.
- Lời nhắn.
- Thời hạn xác nhận.

RSVP trong Preview và Demo phải ở chế độ thử nghiệm, không ghi dữ liệu vào danh sách khách thật.

### 15.2. Lời chúc

Cho phép:

- Bật/tắt lời chúc.
- Cấu hình tiêu đề.
- Xem trước cách hiển thị.
- Quản lý lời chúc.
- Kiểm duyệt nội dung nếu được bật.
- Xóa hoặc ẩn lời chúc không phù hợp.

Không sử dụng lời chúc demo làm dữ liệu thật của người dùng.

### 15.3. Hộp mừng cưới

Cho phép nhập thông tin riêng cho cô dâu và chú rể:

- Ngân hàng.
- Số tài khoản.
- Tên chủ tài khoản.
- Mã QR.
- Nội dung chuyển khoản.
- Tùy chọn bật/tắt.
- Xem trước.

Không tự động xuất bản số tài khoản ngân hàng demo.

Mặc định ẩn hộp mừng cưới cho đến khi người dùng nhập và xác nhận thông tin hợp lệ.

### 15.4. Thanh tiện ích

Hỗ trợ các nút:

- Nhạc nền.
- Chỉ đường.
- Xác nhận tham dự.
- Gửi lời chúc.
- Mừng cưới.
- Thêm vào lịch.
- Chia sẻ thiệp.

Chỉ hiển thị tiện ích đã được bật và có dữ liệu phù hợp.

## 16. Module cá nhân hóa khách mời

Xây dựng theo hướng có thể mở rộng.

Cho phép:

- Nhập tên khách mời.
- Chọn cách xưng hô.
- Tạo lời mời cá nhân hóa.
- Xem trước theo tên khách.
- Tạo liên kết theo khách mời.
- Tạo mã QR tương ứng.
- Phân nhóm khách nhà trai và nhà gái.
- Quản lý trạng thái gửi và phản hồi.

Không tạo một bản sao toàn bộ mẫu thiệp chỉ để thay tên một khách mời.

Sử dụng dữ liệu khách mời được liên kết với Invitation Document.

Không đưa thông tin riêng tư không cần thiết vào URL công khai. Ưu tiên token hoặc định danh khó đoán cho các liên kết cá nhân hóa.

## 17. Đổi mẫu thiệp — Template Switching

Sửa cơ chế `switchCineLovePageTemplate()` hiện tại.

Không sao chép toàn bộ `designState` từ mẫu cũ sang mẫu mới theo node ID.

Quy trình mới:

```text
Chọn mẫu mới
→ Kiểm tra khả năng tương thích
→ Sao lưu đầy đủ mẫu hiện tại
→ Trích xuất Shared Data
→ Tạo Design State từ mẫu mới
→ Semantic Mapping
→ Gắn lại ảnh theo vai trò
→ Đồng bộ thông tin
→ Xem trước mẫu mới
→ Xác nhận đổi mẫu
→ Lưu bản nháp
```

Giữ lại khi phù hợp:

- Tên cô dâu chú rể.
- Thông tin gia đình.
- Ngày cưới.
- Sự kiện.
- Địa điểm.
- Bản đồ.
- Hình ảnh đã tải lên.
- Nhạc nền.
- Thông tin QR.
- Lời mời.
- Câu chuyện tình yêu.
- Cài đặt khách mời.

Không giữ nguyên một cách máy móc:

- Node ID.
- Tọa độ.
- Kích thước.
- Font chữ.
- Z-index.
- Màu sắc.
- Border.
- Mask.
- Animation.
- Cấu trúc layout của mẫu cũ.

Nếu mẫu mới không hỗ trợ một chức năng, giữ dữ liệu trong Shared Data nhưng không tự ý chèn chức năng làm phá vỡ bố cục.

Nếu đổi mẫu thất bại, khôi phục đầy đủ trạng thái trước đó.

Bản thiệp đã xuất bản không bị thay đổi cho đến khi người dùng chủ động xuất bản phiên bản mới.

## 18. Undo, Redo và lịch sử chỉnh sửa

Sửa cơ chế Undo hiện tại chỉ lưu `designState`.

Mỗi thao tác có thể hoàn tác phải ghi nhận các dữ liệu liên quan:

- Shared Data.
- Design Overrides.
- Page Settings.
- Template Reference.
- Calendar.
- Media References.
- Music Settings.
- Animation Settings.
- Feature Settings.

Hỗ trợ:

- Undo.
- Redo.
- Ctrl/Cmd + Z.
- Ctrl/Cmd + Shift + Z.
- Ctrl + Y khi phù hợp.
- Gộp nhiều thao tác nhập liên tục thành một transaction.
- Giới hạn bộ nhớ lịch sử hợp lý.

Không lưu lại toàn bộ dữ liệu ảnh nhị phân trong mỗi lịch sử Undo.

Không đưa các thao tác như zoom, hover hoặc selection vào lịch sử nội dung.

Khi Undo một thay đổi ngày cưới, phải đồng thời khôi phục lịch, countdown, ngày hiển thị và dữ liệu sự kiện liên quan.

## 19. Autosave và lưu trữ dữ liệu

### 19.1. Chiến lược lưu

Áp dụng kết hợp:

- Cập nhật state tức thời.
- Local persistence.
- Debounced save.
- Periodic autosave.
- Manual save.
- Server synchronization.

Tận dụng cơ chế Autosave 30 giây hiện có và cải thiện bằng debounce hợp lý sau khi người dùng ngừng thao tác.

Không gửi API theo từng ký tự người dùng nhập.

Không để yêu cầu lưu cũ ghi đè yêu cầu lưu mới.

### 19.2. Xử lý ngoại tuyến

Khi mất kết nối:

- Giữ nguyên nội dung đang chỉnh sửa.
- Lưu nháp cục bộ nếu có thể.
- Thông báo chưa đồng bộ máy chủ.
- Cho phép tiếp tục chỉnh sửa các chức năng phù hợp.
- Đồng bộ lại khi kết nối được khôi phục.
- Không tự ý ghi đè nếu có xung đột dữ liệu.

Có thể sử dụng IndexedDB cho dữ liệu nháp lớn nếu phù hợp với kiến trúc hiện tại.

### 19.3. Đồng bộ nhiều thiết bị

Người dùng đăng nhập cùng tài khoản phải có thể:

- Tìm thấy thiệp đã lưu.
- Mở lại bản nháp đã đồng bộ.
- Tiếp tục chỉnh sửa.
- Xem trạng thái xuất bản.
- Quản lý phiên bản.

Không phụ thuộc vào LocalStorage để khôi phục toàn bộ thiệp đã được xác nhận lưu trên server.

### 19.4. Xung đột nhiều tab và nhiều thiết bị

Sử dụng revision hoặc optimistic locking.

Nếu phiên bản server mới hơn:

- Cảnh báo người dùng.
- Cho phép tải bản mới.
- Cho phép giữ bản hiện tại thành bản sao.
- Cho phép hợp nhất những thay đổi không xung đột nếu có cơ chế an toàn.

Không âm thầm ghi đè dữ liệu.

### 19.5. Phân tách dữ liệu theo tài khoản

Dữ liệu lưu cục bộ phải có phạm vi người dùng phù hợp.

Khi đăng xuất hoặc chuyển tài khoản, không hiển thị nhầm thiệp của tài khoản trước trong Dashboard.

Việc chuyển bản nháp khách sang tài khoản cần được người dùng xác nhận.

## 20. Tách Draft và Published Version

Đây là yêu cầu P0 bắt buộc.

Hiện tại không được chỉ lưu Published Snapshot lên Backend trong khi bản chỉnh sửa mới chỉ tồn tại trên thiết bị.

Thiết kế lại persistence theo hướng:

```text
Invitation
├── invitationId
├── ownerId
├── draftVersion
├── publishedVersion
├── publicationStatus
├── publicSlug
├── createdAt
└── updatedAt
```

### Draft Version

Bao gồm:

- Template Reference.
- Shared Data.
- Design State.
- Page Settings.
- Media References.
- Revision.
- Updated At.

### Published Version

Bao gồm:

- Snapshot đã được xác nhận xuất bản.
- Template Reference tại thời điểm xuất bản.
- Template version.
- Published Settings.
- Published Design State.
- Published Revision.
- Published At.

Ví dụ:

```text
Draft Revision: 15
Published Revision: 12
```

Khách mời tiếp tục xem Revision 12.

Người dùng có thể chỉnh sửa, lưu và đồng bộ Revision 15 trên mọi thiết bị.

Khi xuất bản thành công:

```text
Draft Revision: 15
Published Revision: 15
```

Quá trình xuất bản phải được thực hiện nguyên tử trên Backend.

Nếu xuất bản thất bại, giữ nguyên Published Revision cũ.

Có database migration an toàn đối với dữ liệu hiện có.

Không xóa hoặc ghi đè thiệp người dùng khi nâng cấp schema.

## 21. Backup và khôi phục

Tận dụng cơ chế backup hiện tại và nâng cấp.

Tạo backup trước khi:

- Đổi mẫu.
- Reset toàn bộ thiệp.
- Khôi phục phiên bản.
- Thực hiện thay đổi hàng loạt.
- Migration dữ liệu.
- Xuất bản nếu cần.

Bản backup phải có đầy đủ:

- Template ID.
- Template version.
- Template code.
- Demo URL hoặc thông tin đủ để xác định runtime.
- Shared Data.
- Design State.
- Settings.
- Media References.
- Revision.
- Thời gian lưu.
- Lý do tạo backup.

Sửa `handleRestoreBackup()` để khôi phục cả mẫu thiệp, không chỉ Design State và Settings.

Cho phép xem trước bản backup trước khi phục hồi.

Khôi phục bản backup thành một Draft Revision mới, không tự động ghi đè phiên bản công khai.

Có chính sách giới hạn số lượng và thời gian lưu backup phù hợp với dung lượng lưu trữ.

## 22. Preview Engine

Xây dựng các chế độ:

### Mobile Preview

Hiển thị thiệp theo kích thước và tương tác điện thoại.

### Tablet Preview

Kiểm tra tỷ lệ, bố cục và khả năng tương tác trên tablet.

### Desktop Preview

Hiển thị theo kích thước màn hình thực tế mà thiết kế hỗ trợ.

### Guest Preview

Mô phỏng toàn bộ trải nghiệm khách mời:

```text
Truy cập đường dẫn
→ Hiển thị bìa
→ Mở thiệp
→ Phát animation
→ Phát nhạc nếu được phép
→ Cuộn nội dung
→ Xem lịch
→ Mở bản đồ
→ RSVP
→ Gửi lời chúc
→ Mừng cưới
```

### Motion Preview

Hỗ trợ:

- Play.
- Pause.
- Replay.
- Điều chỉnh tốc độ.
- Bật/tắt âm thanh.
- Trở về đầu.
- Kiểm tra animation từng section.

Preview phải sử dụng dữ liệu Draft mới nhất, không sử dụng dữ liệu demo mặc định thay cho nội dung người dùng.

Không hiển thị overlay chỉnh sửa trong Guest Preview.

Không ghi dữ liệu RSVP hoặc lời chúc thử vào dữ liệu thật.

## 23. Publish Validation Engine

Trước khi xuất bản, phải kiểm tra toàn bộ nội dung dựa trên capabilities của mẫu.

### Lỗi bắt buộc phải sửa

- Thiếu thông tin cặp đôi bắt buộc.
- Ngày cưới không hợp lệ.
- Lịch sự kiện không hợp lệ.
- Thiếu địa điểm bắt buộc.
- Đường dẫn không hợp lệ.
- Ảnh bắt buộc bị lỗi.
- Mẫu không tồn tại.
- Không có quyền sở hữu thiệp.
- Không có quyền sử dụng mẫu hoặc chức năng trả phí.
- QR không hợp lệ khi tiện ích đang bật.
- Dữ liệu không đáp ứng schema.

### Cảnh báo cần xác nhận

- Còn sử dụng ảnh demo.
- Còn tên cô dâu chú rể demo.
- Còn địa chỉ demo.
- Còn lời mời mặc định.
- Chữ có nguy cơ tràn khung.
- Ảnh chất lượng thấp.
- Ngày cưới đã qua.
- Chưa có bản đồ.
- Chưa có nhạc nền.
- Chưa cấu hình RSVP.
- Chưa cấu hình hộp mừng cưới.

Các chức năng tùy chọn đang tắt không được tính là lỗi thiếu dữ liệu.

Phân biệt:

- Dữ liệu gốc của mẫu.
- Dữ liệu mặc định.
- Dữ liệu người dùng đã chỉnh sửa.
- Dữ liệu người dùng đã xác nhận giữ nguyên.

Checklist không được báo hoàn thành chỉ vì trường dữ liệu có giá trị.

Khi click vào lỗi, tự động điều hướng đến trường tương ứng trong Editor và highlight node trên Canvas.

## 24. Xuất bản và chia sẻ

Luồng xuất bản:

```text
Nhấn Xuất bản
→ Kiểm tra dữ liệu
→ Kiểm tra quyền sở hữu
→ Kiểm tra quyền sử dụng mẫu/gói dịch vụ
→ Kiểm tra media
→ Lưu Draft mới nhất
→ Tạo Published Snapshot
→ Backend xác nhận
→ Hiển thị đường dẫn chính thức
→ Tạo mã QR
→ Cập nhật Dashboard
```

Sử dụng slug thực tế được Backend trả về.

Không hiển thị thông báo thành công nếu server chưa xác nhận.

Cho phép:

- Sao chép liên kết.
- Mở thiệp công khai.
- Tải QR.
- Chia sẻ qua các nền tảng được hỗ trợ.
- Xuất bản phiên bản mới.
- Ẩn thiệp.
- Ngừng xuất bản.
- Quản lý trạng thái thiệp.

Nếu cho phép thay đổi slug sau khi xuất bản, phải cảnh báo ảnh hưởng đến đường dẫn cũ và có chính sách chuyển hướng hoặc giữ alias phù hợp.

Trang công khai phải lấy Published Snapshot chính thức từ Backend.

Không sử dụng bản nháp trong LocalStorage để thay thế dữ liệu công khai.

## 25. Bảo mật Backend và quyền sở hữu

Đây là yêu cầu P0.

Kiểm tra và sửa các vấn đề liên quan đến:

- `SecurityConfig.java`.
- `WeddingInvitationController.java`.
- `WeddingInvitationService.java`.
- JWT authentication.
- Authorization.
- Quyền sở hữu Invitation và Media.

Không cấu hình `permitAll()` cho toàn bộ API chỉnh sửa thiệp.

Phân biệt rõ:

### Public API

- Xem mẫu thiệp công khai.
- Xem thiệp đã xuất bản.
- Gửi RSVP hợp lệ.
- Gửi lời chúc theo cấu hình.
- Các tài nguyên công khai được phép.

### Authenticated API

- Tạo thiệp trong tài khoản.
- Lấy danh sách thiệp cá nhân.
- Đọc bản nháp.
- Chỉnh sửa.
- Đổi mẫu.
- Xóa.
- Xuất bản.
- Quản lý media.
- Quản lý khách mời.
- Quản lý RSVP.

Người dùng chưa đăng nhập có thể trải nghiệm chỉnh sửa cục bộ. Khi cần đồng bộ vào tài khoản hoặc xuất bản, yêu cầu đăng nhập.

Không sử dụng UUID người dùng mặc định chung cho các thao tác ghi dữ liệu thiệp.

Khi không tìm thấy thiệp thuộc chủ sở hữu hiện tại, không tạo entity mới với ID được truyền vào từ yêu cầu cập nhật.

Kiểm tra quyền sở hữu ở Backend, không chỉ dựa vào Frontend.

Bổ sung:

- Input validation.
- URL sanitization.
- XSS protection.
- Kiểm tra upload.
- Giới hạn dung lượng request.
- Rate limiting phù hợp.
- Audit log.
- Kiểm tra quyền sử dụng tài nguyên.
- Bảo vệ thông tin khách mời.
- Không ghi token, thông tin ngân hàng hoặc dữ liệu cá nhân nhạy cảm vào log không cần thiết.

## 26. Responsive Editor

Thiết kế riêng trải nghiệm cho từng nhóm thiết bị.

### Desktop

Sử dụng cấu trúc:

- Toolbar.
- Sidebar công cụ.
- Panel nội dung.
- Canvas trung tâm.
- Inspector.

### Tablet

- Panel có thể thu gọn.
- Inspector dạng drawer.
- Canvas tự động fit.
- Tối ưu thao tác chạm.

### Mobile

Không thu nhỏ toàn bộ giao diện Desktop xuống kích thước điện thoại.

Sử dụng:

- Toolbar đơn giản.
- Canvas là khu vực trung tâm.
- Bottom Navigation.
- Bottom Sheet.
- Form chỉnh sửa theo nhóm.
- Chọn phần tử bằng thao tác chạm.
- Nút lưu và Preview dễ truy cập.
- Vùng chạm đủ lớn.
- Safe Area.
- Xử lý bàn phím ảo.

Kiểm tra ít nhất các kích thước viewport:

- 320px.
- 375px.
- 390px.
- 430px.
- 768px.
- 1024px.
- 1440px.
- 1920px.

Không có lỗi cuộn ngang, che mất nút, modal vượt màn hình hoặc bàn phím làm mất vùng nhập liệu.

## 27. Tối ưu hiệu năng

Kiểm tra và tối ưu:

- Render không cần thiết.
- React state update.
- DOM scanning.
- Event listeners.
- Iframe reload.
- Font loading.
- Image loading.
- Animation loops.
- Media memory.
- Audio instances.
- Autosave requests.
- LocalStorage writes.

Ưu tiên:

- Lazy loading.
- Code splitting.
- Memoization khi có lợi ích thực tế.
- Debounce.
- Batch updates.
- Incremental DOM updates.
- IntersectionObserver.
- RequestAnimationFrame.
- Image optimization.
- Cleanup event listeners.
- AbortController.
- Virtualization cho danh sách lớn khi cần.

Không tối ưu bằng cách xóa animation hoặc giảm chất lượng hình ảnh một cách tùy tiện.

Đo hiệu năng trước và sau thay đổi trên cùng điều kiện.

Mục tiêu:

- Canvas phản hồi nhanh khi chỉnh sửa.
- Không giật khi nhập văn bản.
- Không reload iframe theo mỗi ký tự.
- Không rò rỉ bộ nhớ sau nhiều lần mở Preview.
- Không có nhiều audio phát đồng thời.
- Không nhân đôi listener.
- Không đơ giao diện khi tải nhiều ảnh.
- Animation hướng tới 60 FPS trên thiết bị có khả năng đáp ứng.

Không báo cáo chỉ số hiệu năng nếu chưa đo thực tế.

## 28. Refactor kiến trúc mã nguồn

Kiểm tra các file lớn hiện tại, đặc biệt:

- `CineLoveEditorPage.tsx`.
- `cineLoveCanvasBridge.ts`.

Tách trách nhiệm theo module từng bước, không viết lại toàn bộ cùng lúc.

Cấu trúc tham khảo:

```text
features/editor/
├── core/
│   ├── EditorProvider
│   ├── EditorState
│   ├── EditorHistory
│   ├── EditorCommands
│   └── TemplateManifest
├── workspace/
│   ├── EditorPage
│   ├── EditorToolbar
│   ├── EditorSidebar
│   ├── EditorCanvas
│   └── EditorInspector
├── modules/
│   ├── couple-information/
│   ├── family-information/
│   ├── wedding-events/
│   ├── calendar/
│   ├── media-library/
│   ├── photo-editor/
│   ├── content/
│   ├── typography/
│   ├── opening-cover/
│   ├── animations/
│   ├── music/
│   ├── gift-qr/
│   ├── guest-settings/
│   └── page-settings/
├── engines/
│   ├── BindingEngine
│   ├── RenderingEngine
│   ├── AnimationEngine
│   ├── ValidationEngine
│   └── TemplateMigrationEngine
├── persistence/
│   ├── DraftService
│   ├── AutosaveService
│   ├── BackupService
│   ├── SyncService
│   └── PublishService
├── preview/
├── hooks/
├── types/
├── utils/
└── tests/
```

Đây là kiến trúc tham khảo. Điều chỉnh dựa trên cấu trúc thực tế của repository.

Không tạo nhiều abstraction không cần thiết.

Tận dụng component và service hiện có.

Không thay đổi toàn bộ state management library nếu React State hiện tại vẫn đáp ứng được sau khi tổ chức lại.

## 29. Kiểm thử toàn bộ hệ thống

### 29.1. Unit Test

Kiểm thử:

- Binding Engine.
- Date calculation.
- Lunar calendar.
- Calendar generation.
- Event synchronization.
- Image processing metadata.
- Undo/Redo.
- Template mapping.
- Validation.
- Revision handling.
- Backup restoration.

### 29.2. Integration Test

Kiểm thử:

- Editor → API.
- API → Database.
- Media Upload.
- Draft Save.
- Restore Draft.
- Publish.
- Unpublish.
- Template Switching.
- Authentication.
- Authorization.
- Multi-device synchronization.

### 29.3. End-to-End Test

Các luồng bắt buộc:

**TC-001:** Chọn mẫu, đổi tên cô dâu chú rể, kiểm tra tất cả vị trí liên kết.

**TC-002:** Chỉnh sửa tên trực tiếp trên Canvas, kiểm tra Shared Data.

**TC-003:** Thay ảnh, crop ảnh, kiểm tra mask và animation.

**TC-004:** Thay ngày cưới, kiểm tra thứ, tháng, năm, lịch và Countdown.

**TC-005:** Tạo nhiều sự kiện khác ngày, kiểm tra không ghi đè ngày riêng.

**TC-006:** So sánh Google Calendar và file ICS.

**TC-007:** Thay ảnh bìa, kiểm tra liên kết ảnh trong nội dung.

**TC-008:** Đổi mẫu, kiểm tra dữ liệu được giữ đúng vai trò.

**TC-009:** Khôi phục backup trước khi đổi mẫu.

**TC-010:** Undo và Redo toàn bộ thao tác.

**TC-011:** F5 trong khi chỉnh sửa, kiểm tra dữ liệu.

**TC-012:** Mất mạng, chỉnh sửa, kết nối lại và đồng bộ.

**TC-013:** Mở cùng thiệp trên hai tab.

**TC-014:** Mở cùng thiệp trên hai thiết bị.

**TC-015:** Xuất bản, tiếp tục sửa nháp, kiểm tra bản công khai không thay đổi.

**TC-016:** Đăng xuất và đăng nhập tài khoản khác, kiểm tra không lộ dữ liệu thiệp cũ.

**TC-017:** Người dùng không có quyền thử truy cập và chỉnh sửa thiệp.

**TC-018:** Xuất bản thất bại, kiểm tra bản công khai cũ được giữ nguyên.

**TC-019:** Kiểm tra không xuất bản QR ngân hàng demo.

**TC-020:** Kiểm tra các form thử nghiệm không ghi dữ liệu khách thật.

**TC-021:** Kiểm tra trùng slug.

**TC-022:** Kiểm tra Mobile, Tablet và Desktop.

**TC-023:** Kiểm tra animation sau nhiều lần chỉnh sửa.

**TC-024:** Kiểm tra không mất nội dung khi thay đổi chế độ Editor.

**TC-025:** Kiểm tra font chữ và layout với tên tiếng Việt dài, có dấu.

**TC-026:** Kiểm tra dữ liệu sau migration từ phiên bản Editor cũ.

## 30. Visual Regression và Animation Regression

Kiểm thử toàn bộ mẫu thiệp đang hoạt động trong catalog.

Không chỉ kiểm thử một vài mẫu đại diện rồi kết luận toàn bộ kho mẫu đã hoạt động.

Đối với mỗi mẫu, kiểm tra:

1. Demo gốc.
2. Editor chưa chỉnh sửa.
3. Editor sau chỉnh sửa thông tin.
4. Editor sau thay ảnh.
5. Preview.
6. Published Invitation.

So sánh:

- Bố cục.
- Font chữ.
- Màu sắc.
- Vị trí.
- Tỷ lệ.
- Khung ảnh.
- Layer.
- Mask.
- Hiệu ứng mở.
- Reveal animation.
- Delay.
- Duration.
- Easing.
- Thứ tự xuất hiện.
- Chuyển động liên tục.
- Nhạc nền.
- Tương tác.

Sử dụng screenshot regression, browser automation và kiểm tra animation timeline phù hợp.

Phân biệt rõ thay đổi dự kiến do người dùng chỉnh sửa với regression ngoài ý muốn.

Nếu phát hiện mẫu bị mất chữ, mất ảnh, mất hiệu ứng hoặc sai bố cục, phải khắc phục trước khi đánh dấu mẫu đó hoàn thành.

Không tuyên bố toàn bộ mẫu thiệp đạt 100% nếu chưa có kết quả kiểm thử tương ứng.

## 31. Thứ tự triển khai

### Phase 1 — P0: Ổn định và bảo mật

- Sửa Authentication và Authorization.
- Kiểm tra quyền sở hữu Invitation.
- Tách Draft và Published Version.
- Sửa quá trình xuất bản.
- Sửa slug công khai.
- Sửa đổi mẫu.
- Sửa khôi phục backup.
- Hoàn thiện Publish Validation.

### Phase 2 — P0/P1: Dữ liệu và Renderer

- Template Manifest.
- Single Source of Truth.
- Semantic Binding.
- Media Library.
- Migration Base64.
- Unified Template Runtime.
- Undo/Redo.

### Phase 3 — P1: Trải nghiệm chỉnh sửa

- Guided Editor.
- Advanced Editor.
- Sidebar.
- Inspector.
- Canvas Interaction.
- Calendar và Wedding Events.
- Photo Editor.
- Preview Engine.
- Responsive Editor.

### Phase 4 — P1/P2: Tối ưu và mở rộng

- Motion Editor.
- Guest Personalization.
- Lịch sử phiên bản.
- Multi-device synchronization.
- Tối ưu hiệu năng.
- Accessibility.

### Phase 5 — QA và hoàn thiện

- Unit Test.
- Integration Test.
- End-to-End Test.
- Visual Regression.
- Animation Regression.
- Security Test.
- Performance Test.
- Cross-browser Test.

Mỗi phase phải được kiểm thử trước khi chuyển sang phase tiếp theo.

Nếu phát hiện regression nghiêm trọng, dừng mở rộng chức năng và khắc phục lỗi trước.

## 32. Tiêu chí nghiệm thu bắt buộc

| Mã | Tiêu chí |
|---|---|
| AC-001 | Người dùng có thể chỉnh sửa thiệp mà không cần kiến thức thiết kế. |
| AC-002 | Chỉnh sửa thông tin một lần, đồng bộ tất cả node được liên kết. |
| AC-003 | Sửa trực tiếp trên Canvas và form không gây sai lệch dữ liệu. |
| AC-004 | Thay ảnh không phá vỡ khung ảnh, mask và animation. |
| AC-005 | Ngày cưới và lịch được tính toán chính xác. |
| AC-006 | Hỗ trợ nhiều sự kiện độc lập. |
| AC-007 | Google Calendar và ICS sử dụng dữ liệu thống nhất. |
| AC-008 | Không làm mất hiệu ứng đặc trưng của mẫu. |
| AC-009 | Preview tương ứng với trải nghiệm thực tế sau xuất bản. |
| AC-010 | Undo/Redo hoạt động với dữ liệu nghiệp vụ và thiết kế. |
| AC-011 | Đổi mẫu giữ lại dữ liệu phù hợp, không sao chép layout sai. |
| AC-012 | Backup khôi phục đúng mẫu và nội dung. |
| AC-013 | Dữ liệu nháp được lưu an toàn. |
| AC-014 | Có thể tiếp tục chỉnh sửa bản nháp đã đồng bộ trên thiết bị khác. |
| AC-015 | Bản công khai không thay đổi khi chỉ chỉnh sửa nháp. |
| AC-016 | Không công khai dữ liệu demo ngoài ý muốn. |
| AC-017 | API kiểm tra quyền sở hữu chính xác. |
| AC-018 | Giao diện hoạt động trên Desktop, Tablet và Mobile. |
| AC-019 | Không tạo lỗi mới ở các chức năng đang hoạt động. |
| AC-020 | Toàn bộ mẫu đang hoạt động có kết quả kiểm thử riêng. |

## 33. Báo cáo và tài liệu bàn giao

Sau khi triển khai, tạo thư mục tài liệu phù hợp với quy ước hiện có của repository.

Đề xuất các file:

```text
editor-v2/
├── 01-current-system-audit.md
├── 02-requirements.md
├── 03-user-flow.md
├── 04-editor-architecture.md
├── 05-data-model.md
├── 06-api-contract.md
├── 07-template-manifest.md
├── 08-animation-preservation.md
├── 09-database-migration.md
├── 10-implementation-plan.md
├── 11-test-cases.md
├── 12-test-results.md
├── 13-template-regression-report.md
├── 14-security-report.md
├── 15-performance-report.md
├── 16-changelog.md
└── 17-remaining-issues.md
```

Báo cáo cuối cùng phải có:

- Các chức năng đã sửa.
- Các chức năng đã bổ sung.
- Các file đã thay đổi.
- API đã thay đổi.
- Database migration.
- Các lỗi đã khắc phục.
- Kết quả build.
- Kết quả test.
- Số mẫu đã kiểm tra.
- Số mẫu đạt.
- Số mẫu chưa đạt.
- Danh sách lỗi còn tồn tại.
- Hình ảnh hoặc bằng chứng kiểm thử.
- Hướng dẫn chạy dự án.
- Hướng dẫn rollback.

Không đánh dấu hoàn thành nếu chưa có bằng chứng kiểm thử.

## 34. Yêu cầu thực thi cuối cùng

Hãy thực hiện trực tiếp trên mã nguồn hiện tại của Lovea.

Không chỉ đưa ra lý thuyết, thiết kế giao diện hoặc danh sách đề xuất.

Tiến hành:

1. Đọc toàn bộ kiến trúc liên quan.
2. Xác định lỗi có thật trong hệ thống.
3. Xây dựng phương án sửa.
4. Lập kế hoạch theo phase.
5. Triển khai các thay đổi.
6. Chạy build và kiểm thử.
7. Sửa regression.
8. Kiểm tra từng mẫu thiệp.
9. Hoàn thiện tài liệu.
10. Tổng hợp kết quả.

Không ghi đè các thay đổi chưa commit của người dùng.

Không thực hiện destructive migration hoặc xóa dữ liệu hiện có.

Không tự ý push lên nhánh production hoặc deploy production khi chưa được cho phép.

Nếu có vấn đề chưa thể xử lý do thiếu môi trường, quyền truy cập hoặc dữ liệu, ghi nhận rõ blocker và không báo cáo sai trạng thái.

Mục tiêu cuối cùng là xây dựng Lovea Wedding Invitation Editor trở thành một công cụ chỉnh sửa thiệp cưới chuyên nghiệp, trực quan, dễ sử dụng, có khả năng mở rộng và bảo toàn toàn bộ đặc trưng thiết kế của từng mẫu thiệp.

Ưu tiên theo thứ tự:

**An toàn dữ liệu → Bảo toàn thiết kế gốc → Chính xác dữ liệu → Dễ sử dụng → Hiệu năng → Khả năng mở rộng.**
