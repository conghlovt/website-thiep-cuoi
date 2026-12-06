# Implementation Plan: Code cleanup
**Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)
## Summary
Audit toàn source FE web/admin, tooling và BE; dọn source/cache có bằng chứng; refactor logic trùng và hot path có đo; không thay kiến trúc FE/BE hiện có.
## Technical Context
React/TypeScript/Vite/Rolldown AST hiện cài; Java/Spring/JUnit; Python/PowerShell native. Không thêm tool/dependency mới. Giữ branch hiện tại và dirty files.
## Constitution Check
Giữ domain, contract/accessibility, mã đơn giản, verify build/render/integrity. Các lỗi integrity nền từ111 được so sánh riêng. Snapshot chỉ source, không chứa secrets/DB.
## Structure / Phases
1. Inventory AST, runtime consumers, fingerprints/status/snapshot và baseline lint/integrity.
2. Chốt allowlist; làm gọn validation sự kiện và code chết/lookup thừa đã xác minh. Không dùng graph là bằng chứng duy nhất.
3. Build/lint FE/admin, backend integration; browser editor/legacy/publish/RSVP phù hợp và so sánh dữ liệu/motion.
4. Sau tests, dọn cache/profile đóng bằng PowerShell allowlist trong workspace; ghi bytes trước/sau; xuất Graphify và report.
## Rollback
Snapshot source tại .tmp-publish; giữ hash trước/xóa từng tệp. Cache tái tạo bởi công cụ; không cần lưu browser credentials vào backup. Không drop schema hoặc xóa upload. Không reset/revert dirty file của người dùng.
