# Nguồn mẫu thiệp

`archives/` giữ một bản canonical của mỗi ZIP nguồn và đủ bộ split `.z01`, `.z02`, `.z03`, `.zip`. Không đổi tên riêng từng phần split. `archives/manifest.json` ghi kích thước/SHA-256 để kiểm tra bằng `python scripts/verify-workspace.py` từ workspace root.

Nguồn được dùng bởi `THIEP_CUOI_ONL/scripts/extract-legacy-templates.ps1`; có thể truyền `-ArchiveRoot` nếu dùng kho khác. Tài nguyên phục vụ ứng dụng nằm riêng ở `frontend/public/legacy`. Manifest dọn dẹp: `specs/004-repository-cleanup/operations.json`.
