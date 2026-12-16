# Spec-Driven Development Guide (GitHub Spec Kit)

## Impeccable — quy tắc giao diện dùng chung

- Khi thiết kế, đánh giá hoặc cải thiện giao diện, đọc `.agents/skills/impeccable/SKILL.md` và áp dụng playbook phù hợp. Codex gọi bằng `$impeccable <lệnh> <phạm vi>`.
- Gemini dùng bản tương ứng tại `.gemini/skills/impeccable/SKILL.md`. Hai trợ lý làm việc trên cùng mã nguồn `THIEP_CUOI_ONL/fe/web`.
- Dùng chung `PRODUCT.md`, `DESIGN.md` và `.impeccable/` tại gốc workspace nếu có; đọc trước khi quyết định thay đổi thiết kế. Không tự bịa nội dung sản phẩm hoặc thay thế nhận diện đã có khi chỉ được yêu cầu tinh chỉnh.
- Kết hợp Graphify để tìm file và đánh giá ảnh hưởng trước khi sửa. Chỉ chỉnh giao diện trong phạm vi yêu cầu, kiểm tra kết quả ở các kích thước màn hình liên quan.
- Thiết lập ngữ cảnh lần đầu bằng `$impeccable init` trong Codex hoặc `/impeccable init` trong Gemini. Việc cài skill không đồng nghĩa đã tạo ngữ cảnh sản phẩm.

### Áp dụng tự động khi làm giao diện

- Áp dụng Impeccable khi xây dựng, sửa hoặc đánh giá UI/UX trong `THIEP_CUOI_ONL/fe/web`, kể cả khi người dùng không gọi tên skill. Không áp dụng cho công việc chỉ liên quan backend, Java hoặc cơ sở dữ liệu.
- Đầu mỗi phiên làm giao diện, chạy `.agents/skills/impeccable/scripts/impeccable.cmd context` một lần từ gốc workspace; thêm `--target <đường-dẫn-file-hoặc-route>` khi đã có phạm vi cụ thể. Đây là lệnh nạp ngữ cảnh, khác với lệnh chat `$impeccable`.
- Đọc playbook tương ứng trong `.agents/skills/impeccable/reference/`. Ngay trước khi sửa UI, đọc `reference/craft-floor.md`; xem giao diện hiện tại trước khi quyết định thay đổi.
- Với yêu cầu tinh chỉnh, giữ nhận diện, nội dung và hành vi hiện có. Nếu thiếu `PRODUCT.md`, vẫn có thể thực hiện tinh chỉnh hẹp dựa trên mã nguồn và giao diện thực tế; không bắt buộc khởi tạo lại toàn bộ sản phẩm.
- Nếu launcher không chạy được, thông báo ngắn gọn rồi đọc trực tiếp ngữ cảnh và playbook hiện có để tiếp tục trong phạm vi được yêu cầu.
- Sau khi sửa, kiểm tra giao diện đã render ở desktop/mobile phù hợp, tương tác, trạng thái lỗi và khả năng truy cập có liên quan. Báo rõ phần đã kiểm tra và giới hạn còn lại.

### Lệnh thường dùng

| Mục đích | Lệnh Codex |
|---|---|
| Thiết lập ngữ cảnh sản phẩm | `$impeccable init` |
| Ghi lại hệ thống thiết kế hiện có | `$impeccable document` |
| Lập phương án UX/UI | `$impeccable shape <phạm vi>` |
| Đánh giá trải nghiệm và thiết kế | `$impeccable critique <phạm vi>` |
| Kiểm tra accessibility, responsive, hiệu năng | `$impeccable audit <phạm vi>` |
| Tinh chỉnh giao diện | `$impeccable polish <phạm vi>` |
| Sửa bố cục và khoảng cách | `$impeccable layout <phạm vi>` |
| Thích ứng kích thước màn hình | `$impeccable adapt <phạm vi>` |
| Cải thiện chuyển động | `$impeccable animate <phạm vi>` |

Gemini dùng các lệnh tương ứng với tiền tố `/impeccable`. Danh sách đầy đủ và quy trình chuẩn nằm trong [skill Impeccable](.agents/skills/impeccable/SKILL.md).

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
| ` ` | `$speckit-clarify` | Đặt câu hỏi làm rõ các điểm mơ hồ, mâu thuẫn trước khi lập kế hoạch |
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

## Security audit

- Tự động áp dụng skill [security-audit](.agents/skills/security-audit/SKILL.md) sau mỗi đợt viết hoặc sửa mã nguồn, trước khi báo hoàn thành; người dùng không cần gọi skill riêng.
- Đọc hướng dẫn skill và dùng quy trình diff review trong `.agents/skills/security-audit/DIFF-REVIEW.md` để rà soát các thay đổi mã của nhiệm vụ, cùng ngữ cảnh cần thiết. Không coi đây là kiểm toán toàn bộ dự án; chỉ thực hiện kiểm toán toàn diện khi người dùng yêu cầu.
- Xử lý các vấn đề bảo mật xác thực được trong phạm vi công việc, kiểm tra lại sau khi sửa, và báo rõ phát hiện, giới hạn kiểm tra hoặc lý do chưa thể hoàn tất rà soát. Không kết luận không có vấn đề nếu bước rà soát không chạy thành công.
- Giữ nguyên các thay đổi có sẵn của người dùng và không tự gửi báo cáo ra dịch vụ bên ngoài. Các yêu cầu về kiểm thử, Graphify và Spec Kit vẫn áp dụng.

## graphify

### Quy tắc dùng bản đồ chung cho Codex và Gemini

- Áp dụng tự động khi tìm hiểu, sửa lỗi, thêm chức năng hoặc refactor mã nguồn; người dùng không cần gọi lệnh Graphify riêng.
- Thư mục làm việc cho các lệnh bên dưới: `D:/developer/Website`.
- Bản đồ chung: `graphify-out/graph.json`, hiện lập chỉ mục mã nguồn trong `THIEP_CUOI_ONL`. `graphify-out/graph.html` là bản trực quan cho người dùng; trợ lý truy vấn dữ liệu bằng CLI.
- Trước lần tìm kiếm hoặc đọc mã nguồn đầu tiên của mỗi nhiệm vụ, chạy `graphify query "<mục tiêu hoặc thành phần cần làm việc>"`. Dùng kết quả để xác định file và quan hệ liên quan.
- Trước khi sửa thành phần dùng chung, truy vấn các thành phần gọi nó và phụ thuộc của nó để đánh giá phạm vi ảnh hưởng. Có thể dùng `graphify explain "<tên thành phần>"` và `graphify path "<A>" "<B>"`.
- Đọc mã nguồn thực tế trước khi sửa; xác minh đường dẫn và quan hệ từ graph. Đường dẫn tương đối trong graph có thể cần ghép với `THIEP_CUOI_ONL/`. Không coi graph là bằng chứng duy nhất vì nó có thể thiếu hoặc đã cũ.
- Nếu kết quả truy vấn bị cắt, tăng `--budget` hoặc thu hẹp câu hỏi. Nếu graph thiếu dữ liệu, không có kết quả hoặc CLI bị lỗi, được dùng `rg` và đọc file trực tiếp để tiếp tục; nêu ngắn gọn giới hạn này khi báo kết quả.
- Nếu graph chưa có, tạo bằng lệnh cập nhật bên dưới. Sau khi hoàn thành một đợt sửa mã nguồn, cập nhật graph một lần rồi xuất lại HTML:

```powershell
graphify extract ./THIEP_CUOI_ONL --code-only --out .
graphify export html
```

- Dùng đúng phạm vi trên khi cập nhật để tránh đưa các repository lồng nhau và công cụ tạm vào graph. Phân tích `--code-only` chạy cục bộ, không cần API key.
- Nếu PowerShell chưa nhận lệnh `graphify`, dùng `& "$env:USERPROFILE/.local/bin/graphify.exe"` thay cho tên lệnh.
- Không tự sửa `graph.json` bằng tay. Không ghi đè các thay đổi mã nguồn có sẵn của người dùng khi cập nhật graph.
- Các yêu cầu về Spec Kit và kiểm thử vẫn áp dụng; Graphify hỗ trợ định hướng và đánh giá ảnh hưởng.
- Khi người dùng gọi `$graphify` hoặc `/graphify`, đọc và thực hiện skill Graphify đã cài.
