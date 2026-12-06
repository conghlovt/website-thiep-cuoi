# Kiểm chứng
Audit source bằng audit-imports.mjs; inventory storage bằng audit-storage.py. Không tự xóa theo kết quả candidate.
Chạy build/lint web/admin; Maven package với LOVEA_DB_QA=true vào schema integration riêng. Kiểm tra browser và các invariants114 chịu ảnh hưởng; snapshot/fingerprint nguồn157 mẫu trước/sau. python scripts/verify-workspace.py giữ nguyên các lỗi nền khi đối chiếu.
Không chạy hai browser scripts cùng CDP port. Main5183/8093 và QA5185/8095 giữ dữ liệu riêng. Graphify extract đúng THIEP_CUOI_ONL rồi export html.
