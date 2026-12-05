# Spec Kit convergence — feature 111

Kết quả: phần triển khai theo spec/plan/tasks đã hoàn tất, không có chức năng bắt buộc còn chưa xây dựng. Không mở rộng sang đổi dữ liệu/UI/API để làm xanh lỗi baseline.

| Yêu cầu | Bằng chứng |
|---|---|
| FR-001 / SC-001: audit trước xóa | AST hai FE, Graphify, consumer search; 15 source có ZIP/hash; hai tooling JSON được giữ; Spring APIs giữ nguyên |
| FR-002: prune dependency có kiểm soát | 4 direct/2 transitive bị gỡ, retainedVersionsChanged=[]; build/lint pass |
| FR-003 / SC-002: cleanup an toàn có số liệu | exact manifest, absolute/reparse/active-profile preflight; 94 cache cũ và 7 target test mới dọn xong, không thất bại |
| FR-004/005: dữ liệu và khả năng phục hồi | removed-source.zip verified; public assets/DB/uploads/archives/tooling không bị xóa; 91 BE source giữ hash |
| FR-006 / SC-004: optimization có đo | bounded cache, 13 focused checks; 7.080 alias parity cases; controlled benchmark exact HTML |
| FR-007 / SC-003: verification | FE/admin build/lint; 57 BE tests/package; save 35; Chrome/Edge 58+14 mỗi browser; compatibility 21; render 20 trước/sau |
| FR-008: report/Graphify | verification.vi.md, docs/codebase-cleanup.md, Graph 2570/6366/145 + HTML |

Giới hạn static/dynamic audit, lỗi integrity cũ, cảnh báo lint cũ, browser/device chưa kiểm tra, phép đo có tải nền và các tài nguyên chưa chứng minh thừa đều được ghi rõ. Không có yêu cầu phải xóa tài nguyên không có đủ bằng chứng. Nguồn giả lập/baseline vẫn được giữ để tái lập kiểm thử; cache mới sinh sau đợt test đã dọn.

Không cần pha convergence bổ sung. Chưa commit/push/deploy.
