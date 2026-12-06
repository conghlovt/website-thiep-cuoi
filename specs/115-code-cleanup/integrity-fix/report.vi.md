# Sửa năm lỗi workspace integrity — 06/12/2026

Kiểm tra hiện hành đã đạt **0 failures**, catalog FE/BE khớp nguyên byte đủ **157 mẫu**. Bốn tư liệu lịch sử chưa có bản gốc để khôi phục; tình trạng này vẫn hiển thị trong `warnings` và làm chế độ `--strict-history` thất bại. Không gọi việc sửa chính sách kiểm tra là phục hồi bốn tư liệu đó.

| Lỗi trước đây | Nguyên nhân | Kết quả |
|---|---|---|
| Catalog FE/BE khác nhau | Builder chỉ ghi FE; đồng bộ bìa cập nhật từng bản riêng nên BE giữ taxonomy/màu/metadata mở thiệp cũ | FE curated giữ nguyên; BE copy chính xác từ FE. Builder ghi cả hai bản từ cùng buffer; có lệnh check/sync riêng |
| Thiếu `chungdoi.com.zip` | Operations004 còn ghi việc di chuyển; commit `fcf5c7dce223f16f125537b4cb6dcda5a4f18c39` đã loại archive này khỏi manifest hiện hành, V3 đã gỡ mẫu ChungDoi | Ghi đúng một mục lịch sử không bắt buộc trong retention policy; vẫn báo unavailable |
| Thiếu `tools/investigation` | Thư mục điều tra một lần, đã thiếu từ feature078; chưa từng được track trong Git | Ghi mục lịch sử riêng, cập nhật tài liệu vốn mô tả nó còn hiện hữu |
| Thiếu `mehappy_rules.css` | CSS không dùng trong sản phẩm, chỉ được giữ làm chứng cứ theo operations004; không có bytes gốc trong Git | Ghi mục lịch sử, giữ checksum cũ; nếu tìm được file, verifier sẽ kiểm tra nội dung |
| Thiếu baseline `20261111` | Baseline trước sửa, đã thiếu từ feature078; không có bản gốc trong Git | Ghi tình trạng thiếu chứng cứ, không tạo thư mục rỗng để làm xanh check |

## Các thay đổi

- `THIEP_CUOI_ONL/scripts/catalog-files.mjs`: đọc/validate nguồn FE, sync nguyên byte, kiểm tra drift chỉ đọc, writer dùng chung.
- `THIEP_CUOI_ONL/scripts/build-full-catalog.mjs`: các mode check/sync độc lập; `--sync-covers` bắt đầu từ FE; default discovery giữ metadata đã review theo ID và ghi cả hai bản. Không chạy tái sinh catalog thật trong đợt sửa này.
- `THIEP_CUOI_ONL/be/src/main/resources/data/fullTemplateCatalog.json`: bản seed đồng bộ FE; không thay dữ liệu database đang có.
- `THIEP_CUOI_ONL/package.json`: thêm `catalog:check`, `catalog:sync`, `test:catalog`.
- `reference-assets/retention-policy.json`: chỉ liệt kê chính xác bốn bản ghi lịch sử, có lý do và nguồn đối chiếu. Không thay `operations.json` hoặc manifest ZIP canonical.
- `scripts/verify-workspace.py`: phân biệt tài sản hiện hành và chứng cứ lịch sử; thêm `--strict-history`. Mục ngoại lệ phải khớp source/destination/checksum của bản ghi gốc, không được chứa archive canonical. Tệp lịch sử hiện diện vẫn phải đúng checksum/size; đường dẫn khác thiếu vẫn lỗi.
- README FE/BE và `THIEP_CUOI_ONL/docs/architecture.md`: cập nhật nguồn catalog chuẩn, lệnh kiểm tra và tình trạng tài liệu lịch sử.
- Kiểm thử: `THIEP_CUOI_ONL/tests/catalog/catalog-sync.test.mjs`, `test_workspace_integrity.py` trong thư mục này.

## Kiểm tra thực thi

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Workspace hiện hành | **0 lỗi**, 5 ZIP canonical đúng hash, 157 demo tồn tại, catalog khớp; 4 cảnh báo lịch sử | `integrity-default.json` |
| Strict history | Exit **1** có chủ đích, đúng 4 tư liệu thiếu, không còn catalog drift | `integrity-strict.json`, `verification-exits.json` |
| Kiểm thử workspace | **18/18** đạt, gồm các trường hợp âm: mất/hỏng ZIP canonical, catalog drift, mất demo, missing move mới, policy sai/trùng/canonical, source backup, old path và path escape | `workspace-tests.log` |
| Kiểm thử catalog | **8/8** đạt: check chỉ đọc, sync idempotent, giữ false/null, dữ liệu ID lỗi/trùng không ghi đè, CLI xung đột, discovery và sync cover | `tests-catalog.log` |
| Backend package/PostgreSQL QA | **109/109**, không failure/error/skip, BUILD SUCCESS | `backend-build.log` |
| Web TypeScript/Vite build | Thành công, **29,37 giây**; vẫn có cảnh báo chunk lớn và callback xử lý output chậm như trước | `frontend-build.log` |
| Web lint | Đạt | `frontend-lint.log` |
| Dữ liệu được bảo vệ | **315/316 hash giữ nguyên**; khác biệt duy nhất được chủ đích cho phép là catalog BE để giống FE. 157 HTML và157 manifest không đổi | `protected-checks.json` |
| Artifact backend | Catalog trong JAR cũng giống nguyên byte FE | `protected-checks.json` |
| Lịch sử | `operations.json` và archive manifest không đổi; baseline lỗi cũ không bị sửa lại | `protected-checks.json` |
| Whitespace | `git diff --check` exit0 | `protected-checks.json` |

FE catalog giữ SHA-256 `23346e658210678b6b94c99532e3a7c417e82912d82a6cea5e3134e3a99791e6`. Các khác biệt đã đồng bộ sang BE là taxonomy, style, màu và thông tin hiệu ứng mở; ID, tên, ảnh, demo, tier và nội dung tham chiếu đã khớp trước đó và vẫn giữ nguyên.

Không sửa giao diện hoặc animation, không chỉnh database public, không thêm dependency. Không chạy lại bộ ảnh toàn157 mẫu vì các tệp render và catalog FE không đổi. Graphify được cập nhật đúng phạm vi `THIEP_CUOI_ONL` và xuất HTML; parser vẫn có giới hạn trích xuất một phần component legacy đã ghi nhận trước đó, TypeScript/build qua.

## Lệnh dùng tiếp

Tại workspace `D:/developer/Website`:

```powershell
python -B scripts/verify-workspace.py
python -B scripts/verify-workspace.py --strict-history
python -B specs/115-code-cleanup/integrity-fix/test_workspace_integrity.py
```

Tại app `D:/developer/Website/THIEP_CUOI_ONL`:

```powershell
npm run catalog:check
npm run catalog:sync
npm run test:catalog
```

Hiện là thay đổi **cục bộ**, chưa commit/push GitHub. Để kiểm toán lịch sử đạt đầy đủ, vẫn cần bốn tư liệu gốc; không có bản gốc thì không thể xác nhận đã phục hồi chúng.
