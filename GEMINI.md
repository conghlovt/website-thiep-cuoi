## Impeccable — quy tắc giao diện dùng chung

- Khi thiết kế, đánh giá hoặc cải thiện giao diện, đọc `.gemini/skills/impeccable/SKILL.md` và áp dụng playbook phù hợp. Gemini gọi bằng `/impeccable <lệnh> <phạm vi>`.
- Codex dùng bản tương ứng tại `.agents/skills/impeccable/SKILL.md`. Hai trợ lý làm việc trên cùng mã nguồn `THIEP_CUOI_ONL/fe/web`.
- Dùng chung `PRODUCT.md`, `DESIGN.md` và `.impeccable/` tại gốc workspace nếu có; đọc trước khi quyết định thay đổi thiết kế. Không tự bịa nội dung sản phẩm hoặc thay thế nhận diện đã có khi chỉ được yêu cầu tinh chỉnh.
- Kết hợp Graphify để tìm file và đánh giá ảnh hưởng trước khi sửa. Chỉ chỉnh giao diện trong phạm vi yêu cầu, kiểm tra kết quả ở các kích thước màn hình liên quan.
- Thiết lập ngữ cảnh lần đầu bằng `/impeccable init`. Việc cài skill không đồng nghĩa đã tạo ngữ cảnh sản phẩm.

### Quy trình và lệnh dùng chung

- Tự động áp dụng Impeccable khi xây dựng, sửa hoặc đánh giá UI/UX trong `THIEP_CUOI_ONL/fe/web`; không cần người dùng gọi tên skill. Không áp dụng cho công việc chỉ liên quan backend, Java hoặc cơ sở dữ liệu.
- Đọc và làm theo Setup trong `.gemini/skills/impeccable/SKILL.md`: nạp `context` một lần mỗi phiên bằng launcher thuộc thư mục skill, đọc playbook phù hợp và đọc `reference/craft-floor.md` ngay trước khi sửa UI.
- Tuân theo mục “Impeccable — quy tắc giao diện dùng chung” trong [AGENTS.md](AGENTS.md), gồm giới hạn phạm vi, bảo toàn nhận diện và kiểm tra giao diện đã render ở các kích thước liên quan.
- Lệnh thường dùng: `/impeccable init`, `/impeccable document`, `/impeccable shape <phạm vi>`, `/impeccable critique <phạm vi>`, `/impeccable audit <phạm vi>`, `/impeccable polish <phạm vi>`, `/impeccable layout <phạm vi>`, `/impeccable adapt <phạm vi>`, `/impeccable animate <phạm vi>`.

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
