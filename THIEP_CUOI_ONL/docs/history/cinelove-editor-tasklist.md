# 📋 TÀI LIỆU ĐẶC TẢ SẢN PHẨM & KẾ HOẠCH TRIỂN KHAI LUỒNG CHỈNH SỬA THIỆP CINELOVE (V2.0)

> **Khối thực hiện:** Khối 1 — Ban Điều Hành & Quản Trị Dự Án (`agency-product-manager`, `agency-senior-project-manager`, `agency-agents-orchestrator`)  
> **Đối tượng bàn giao:** Khối 2 (Software Engineering), Khối 3 (QA & Testing), Khối 4 (UI/UX & Creative)  
> ** Mục tiêu cốt lõi:** Chuyển đổi trình chỉnh sửa thiệp từ mô hình chỉnh từng phần tử rời rạc sang **Editor dựa trên Template bất biến + Đồng bộ dữ liệu từ một nguồn duy nhất (Single Source of Truth) + Giữ nguyên 100% Animation của bản Demo**.

---

## 1. PHÂN TÍCH MỤC TIÊU SẢN PHẨM & NGUYÊN TẮC UX (`agency-product-manager`)

### 1.1. Triết lý sản phẩm
- **Người dùng không "thiết kế thiệp" từ con số 0** — họ **"điền thông tin vào một thiết kế đã hoàn thiện"**: `Chọn mẫu → Điền nội dung → Xem trước → Gửi khách`.
- **Template bất biến, Dữ liệu tách rời**:
  - Mẫu thiệp (`templateId`, cấu trúc bố cục, style lịch, preset chuyển động) là bất biến.
  - Người dùng chỉ lưu `sharedData` (dữ liệu chung đồng bộ toàn thiệp) và `designState` (`overrides` cho từng vị trí).
- **Chế độ mặc định là "Điền nội dung" (`Content Mode`), có nút bật "Chỉnh sửa nâng cao" (`Advanced Mode`)**:
  - **Mặc định (5 mục thanh trái)**: `1. Thông tin` · `2. Ảnh` · `3. Lịch & Sự kiện` · `4. Âm nhạc` · `5. Tiện ích`.
  - **Chỉnh sửa nâng cao**: Mở khóa `Quản lý lớp (Layers)`, `Đổi mẫu`, `Tọa độ X/Y/W/H`, và `Preset Animation` (`Giữ theo mẫu`, `Fade`, `Slide`, `Zoom`, `None`).

### 1.2. Cơ chế Đồng bộ một nguồn duy nhất (`Single Source of Truth`) & Bảo vệ trường dẫn xuất
- **Một giá trị — Nhiều vị trí (`One Value, Multiple Bindings`)**:
  | Trường gốc (`SharedData`) | Các thành phần tự động cập nhật đồng thời trên toàn thiệp |
  | :--- | :--- |
  | `brideName` | Trang bìa, Lời mời thân thiệp, Phong bì / Màn mở đầu, Hộp quà QR, Sự kiện Lịch |
  | `groomName` | Trang bìa, Lời mời thân thiệp, Phong bì / Màn mở đầu, Hộp quà QR, Sự kiện Lịch |
  | `weddingDate` | Ngày trên bìa (`23 MAY 2026` / `23.05.2026`), Lịch tháng (`calendarMonth`, `calendarYear`, khoanh trái tim `calendarDays`), Thứ trong tuần (`dayOfWeek`), Đếm ngược (`countdownTarget`), Nút Thêm vào lịch (`Add to Calendar`) |
  | `ceremonyTime` | Giờ đón khách / Lễ Thành Hôn trên thân thiệp, Nút nhắc lịch |
  | `receptionTime` | Giờ khai tiệc trên thân thiệp, Đếm ngược |
  | `venueName` & `venueAddress` | Khối địa điểm tiệc cưới, Khung bản đồ Google Maps nhúng, Nút chỉ đường, Sự kiện Google/Apple Calendar |
- **Không cho người dùng sửa nhầm dữ liệu dẫn xuất (`Derived Fields Protection`)**:
  - Người dùng chỉ chọn **`weddingDate`** (ví dụ `2026-06-14`).
  - Hệ thống tự động suy diễn chính xác:
    - `dayOfWeek`: `Chủ Nhật` (hoặc `Sunday` nếu dòng chữ gốc của mẫu là tiếng Anh)
    - `monthName`: `Tháng 06` / `JUNE` / `JUN`
    - `calendarMonth = 6`, `calendarYear = 2026`, `calendarHighlightedDay = 14`
    - `countdownTarget = 2026-06-14T10:30:00`
  - Ngăn chặn hoàn toàn lỗi phổ biến: đổi ngày cưới nhưng quên đổi "Thứ Bảy" sang "Chủ Nhật".

---

## 2. KIẾN TRÚC 6 LỚP KỸ THUẬT (`agency-software-architect`)

```text
Template Schema (DOM & Metadata gốc của mẫu CineLove)
       ↓
Invitation Data Store (sharedData + events[] + overrides + publishedSnapshot)
       ↓
Binding Engine (Tự động ánh xạ trường gốc → trường dẫn xuất → cập nhật toàn bộ node liên kết)
       ↓
Shared Renderer (Cùng 1 engine hiển thị cho Editor Canvas, Preview Modal & Public View /thiep/:slug)
       ↓
Animation Runtime (Editor = Paused mặc định + nút Xem hiệu ứng; Preview/Public = Chạy từ đầu + prefers-reduced-motion)
       ↓
Editor / Preview / Public View (Thanh trái 5 mục, Image Slot Strip dưới đáy, Panel phải theo ngữ cảnh)
```

---

## 3. PHÂN RÃ CÔNG VIỆC CHO KHỐI 2 (`agency-senior-project-manager` & `agency-agents-orchestrator`)

- [x] **Task 2.1 — Nâng cấp Schema & Store (`cineLoveTypes.ts` & `cineLoveAutosave.ts`)**:
  - Bổ sung `CineLoveSharedData`, `CineLoveEventItem` (`ceremony` / `reception`), `CineLoveFieldBinding`, và `CineLovePhotoCrop` (`{ x, y, zoom }` chuẩn hóa `0..1`).
  - Hỗ trợ `animationPreset` (`template-default` | `fade` | `slide` | `zoom` | `none`) và `reduceMotionOnLowEnd: boolean` trong `CineLovePageSettings`.
  - Tách biệt rõ `localRevision`, `syncedRevision`, `publishedRevision` kèm `publishedDesignState` và `publishedSettings`.
- [x] **Task 2.2 — Xây dựng Binding Engine & Animation Runtime (`cineLoveCanvasBridge.ts`)**:
  - Tự động phát hiện liên kết dữ liệu (`fieldBinding`) khi quét template (`groomName`, `brideName`, `weddingDate`, `dayOfWeek`, `ceremonyTime`, `receptionTime`, `venueName`, `venueAddress`).
  - Hàm `synchronizeSharedDataToOverrides`: Khi đổi `sharedData`, tự động tính `dayOfWeek`, giữ nguyên định dạng ngày của từng dòng chữ (`DD.MM.YYYY`, `DD/MM/YYYY`, `DD MAY YYYY`, `Ngày DD tháng MM năm YYYY`), cập nhật Lịch tháng (`.calendar.componentBOX`), Bản đồ và nút **Thêm vào lịch (Google Calendar / Tải file `.ics`)**.
  - Hàm điều khiển Animation Runtime:
    - Trong Editor: `isAnimationPaused = true` mặc định (để canvas đứng yên khi sửa chữ), bật chạy thử khi bấm **"▶️ Xem hiệu ứng"**.
    - Hỗ trợ `@media (prefers-reduced-motion: reduce)` và chế độ giảm tải hiệu ứng rơi trên thiết bị yếu.
- [x] **Task 2.3 — Tái thiết kế Giao diện Editor 3 Vùng + Image Slot Strip (`CineLoveEditorPage.tsx`)**:
  - **Thanh trái 5 mục mặc định**: `Thông tin` · `Ảnh` · `Lịch & Sự kiện` · `Âm nhạc` · `Tiện ích` + nút bật `Chế độ nâng cao`.
  - **Thanh Image Slot Strip dưới chân Canvas**: Hiển thị danh sách `[Ảnh bìa] [Ảnh 02] [Ảnh 03]...`; di chuột hiện thông tin vị trí khung, bấm vào tự cuộn tới khung ảnh, highlight và mở bộ cắt ảnh / điểm lấy nét chuẩn hóa `{ x, y, zoom }`.
  - **Panel phải thay đổi thông minh theo ngữ cảnh (Context-Aware Right Panel)**:
    - Không chọn gì (`selectedNodeId === null`) → Hiển thị **Thông tin thiệp, Danh sách kiểm tra trước xuất bản (Pre-publish Checklist) & Xuất bản**.
    - Chọn Ảnh → Thay ảnh / Cắt ảnh & Điểm lấy nét (`crop: { x, y, zoom }`).
    - Chọn Lịch / Ngày cưới / Đếm ngược → Mở ngay bảng **Lịch & Sự kiện đồng bộ toàn thiệp**.
    - Chọn Chữ → Mở ô sửa nội dung + báo trạng thái đồng bộ dữ liệu gốc + preset kiểu chữ.
  - **Preview Remount (`previewSessionId++`)**: Mỗi lần bấm **Xem thử**, tăng `previewSessionId` để hủy runtime cũ, mount lại iframe từ `scroll = 0`, reset IntersectionObserver và chạy lại màn mở phong bì + animation cuộn từ đầu.

---

## 4. 13 TIÊU CHÍ NGHIỆM THU BẮT BUỘC DÀNH CHO KHỐI 3 (`agency-code-reviewer` & `agency-test-automation-engineer`)

1. Đổi ngày cưới một lần phải cập nhật bìa, lịch, countdown và calendar event.
2. Đổi ngày sang tháng khác phải render đúng số ngày và đúng thứ (`Thứ Hai`..`Chủ Nhật`).
3. Đổi ảnh phải giữ nguyên frame, crop mặc định (`{ x, y, zoom }`) và animation.
4. Thay tên dài phải không phá layout trên mobile (`resolveTextVerticalOverlaps`).
5. Animation trong preview phải có cùng preset, timing, easing và trigger như demo.
6. Bấm preview lần hai phải chạy lại animation từ đầu (`previewSessionId++`).
7. Scroll animation phải reset đúng khi reload.
8. Opening animation phải lấy dữ liệu mới nhưng giữ motion gốc.
9. Draft (`localRevision`) và published version (`publishedRevision`) phải tách nhau.
10. Public page (`/thiep/:slug`) phải render cùng component tree / engine với preview.
11. Tương thích Chrome Android, Safari iPhone và trình duyệt nhúng Zalo/Messenger.
12. Khi `prefers-reduced-motion` được bật, tự động giảm/tắt hiệu ứng chuyển động không thiết yếu.
13. Có chế độ giảm tải hiệu ứng rơi liên tục trên máy yếu (`reduceMotionOnLowEnd`).
