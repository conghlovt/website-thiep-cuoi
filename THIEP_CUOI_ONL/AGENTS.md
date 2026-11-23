# Spec-Driven Development Guide (GitHub Spec Kit)

Dự án này được tích hợp toàn diện với **GitHub Spec Kit** (`specify-cli`), hỗ trợ song song cả **OpenAI Codex CLI** (`codex`) và **Google Antigravity** (`antigravity` / `agy`).

---

## 1. Cấu Trúc Spec Kit & Quản Lý Agent

- **CLI chính thức**: `specify` (v1.4.0) chạy trên nền tảng Python 3.11+.
- **Thư mục cấu hình**: `.specify/` chứa scripts PowerShell, templates và hiến pháp (`memory/constitution.md`).
- **Thư mục Agent Skills chung**:
  - `.agents/skills/`: Chuẩn mở Agent Skills (Antigravity & Codex CLI cùng nhận diện).
  - `.codex/skills/`: Junction liên kết trực tiếp tới `.agents/skills/` (Tối ưu hóa độ tương thích 100% cho Codex CLI).
- **Hệ điều hành thực thi scripts**: Hỗ trợ đầy đủ Windows PowerShell 5.1 và PowerShell 7+ (`.specify/scripts/powershell/`).

---

## 2. Quy Trình Phát Triển Theo Spec (Spec-Driven Workflow)

Tất cả các tính năng lớn, module mới, hoặc thay đổi hệ thống cần tuân thủ quy trình 6 bước:

```
[1. Constitution] -> [2. Specify] -> [3. Clarify] -> [4. Plan] -> [5. Tasks] -> [6. Implement & Converge]
```

### Danh sách Skills / Slash Commands có sẵn:

| Lệnh Antigravity | Lệnh Codex CLI | Mục đích sử dụng |
|---|---|---|
| `/speckit-constitution` | `$speckit-constitution` | Thiết lập hoặc cập nhật các nguyên tắc kiến trúc cốt lõi, ràng buộc dự án |
| `/speckit-specify` | `$speckit-specify` | Khởi tạo hoặc cập nhật tài liệu đặc tả tính năng (`specs/<feature>/spec.md`) |
| `/speckit-clarify` | `$speckit-clarify` | Đặt câu hỏi làm rõ các điểm mơ hồ, mâu thuẫn trước khi lập kế hoạch |
| `/speckit-plan` | `$speckit-plan` | Lập kiến trúc kỹ thuật và giải pháp triển khai chi tiết (`plan.md`) |
| `/speckit-checklist` | `$speckit-checklist` | Tạo danh sách kiểm tra chất lượng, acceptance criteria, edge cases |
| `/speckit-tasks` | `$speckit-tasks` | Chia nhỏ kế hoạch thành các task thực thi độc lập (`tasks.md`) |
| `/speckit-analyze` | `$speckit-analyze` | Phân tích tính nhất quán, bảo mật và rủi ro kiến trúc giữa spec và code |
| `/speckit-implement` | `$speckit-implement` | Tiến hành viết mã, triển khai các task đã xác định |
| `/speckit-converge` | `$speckit-converge` | Đối soát nghiệm thu giữa sản phẩm cuối cùng và đặc tả ban đầu |

---

## 3. Cách Sử Dụng Trên Từng AI Assistant

### 3.1. Dành cho Google Antigravity (AGY)
- Gõ trực tiếp slash command trong khung chat:
  - Ví dụ: `/speckit-specify Xây dựng trang quản lý RSVP cho khách mời`
  - Hoặc: `/speckit-plan`, `/speckit-tasks`
- Antigravity sẽ tự động đọc `SKILL.md` tương ứng từ `.agents/skills/` và hướng dẫn bạn từng bước.

### 3.2. Dành cho OpenAI Codex CLI (`codex`)
- Trong phiên làm việc `codex`, bạn có thể:
  - Gọi kỹ năng bằng tiền tố `$`: `$speckit-specify <mô tả>` hoặc `/speckit-specify <mô tả>`
  - Hoặc ra lệnh bằng ngôn ngữ tự nhiên: `"Sử dụng speckit-specify để tạo spec cho tính năng mới"`
- Codex CLI sẽ nhận diện lệnh thông qua file `AGENTS.md` và thư mục `.agents/skills/` hoặc `.codex/skills/`.

---

## 4. Lệnh Hữu Ích Với `specify` CLI

```powershell
# Kiểm tra phiên bản specify
specify version

# Kiểm tra tình trạng các agent và công cụ tích hợp
specify check

# Xem danh sách các agent đã cài đặt trong dự án
specify integration list
```
