# Đối soát Spec Kit — feature 110

Kết quả: các yêu cầu tái cấu trúc đã triển khai; không còn phần chức năng bắt buộc chưa xây dựng. Đối soát dựa trên spec.md, plan.md, tasks.md và constitution, sau khi hoàn tất triển khai.

| Yêu cầu | Bằng chứng |
|---|---|
| FR-001 / SC-001: ba root chuẩn, không mất source | fe/web, fe/admin, be; compatibility 21/21; migration-result.json 0 missing |
| FR-002 / FR-005: bảo toàn nội dung, dữ liệu, môi trường | 11.290 file bảo vệ không đổi hash; ports/Compose volume giữ nguyên; 157 prepared HTML đúng bytes |
| FR-003 / FR-004 / SC-004: vận hành/review | root package scripts, start-*.bat, workspace-paths adapters, lovea.code-workspace, README/mapping |
| FR-006: kiểm kê | inventory-before/after, migration-result, historical-image-mismatch; không xuất nội dung secret |
| FR-007: tách cấu hình | vite.config 38 dòng; tooling/legacyTemplatesPlugin; tsc/lint/build và 21 compatibility checks |
| FR-008 / SC-002 / SC-003: kiểm tra và Graphify | FE/admin build/lint; backend 57 tests + package; save 35; browser 58+14 mỗi Chrome/Edge; render 10; Graph 2590/6414/132 + HTML |
| FR-009: bàn giao minh bạch | verification.vi.md nêu baseline 5 integrity failures, checksum ảnh cũ, giới hạn, số đo có tải I/O khác nhau và trạng thái cục bộ |

Không sửa ảnh hoặc catalog để làm xanh các kiểm tra dữ liệu lịch sử. Các lỗi cũ được giữ hiển thị và có bằng chứng byte trước/sau; chúng không phải phần chức năng còn thiếu của migration. Không thêm task ngoài phạm vi để đổi dữ liệu sản phẩm.

Kế hoạch không đổi UI/runtime, không nâng cấp dependency/toolchain và không publish: phù hợp hiện trạng. Review dùng mapping và manifest, không reset/stage toàn working tree. Các task T001–T012 đã có bằng chứng hoàn thành; không cần pha convergence bổ sung.
