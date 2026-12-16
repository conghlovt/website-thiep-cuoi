# Kế hoạch sửa phân tách phiên lưu

Rà soát chuỗi lưu và ranh giới tài khoản, tái hiện bằng Playwright không ghi máy chủ thật. Kiểm tra lại phiên sau lời gọi quyền lợi trước khi xây dựng/gửi yêu cầu lưu. Kiểm tra các đường gọi lưu, lưu tự động và xuất bản cùng dùng `saveSnapshot`; giữ nguyên các cơ chế lưu cục bộ, revision và quyền máy chủ. Chạy kiểm thử trình duyệt ở desktop/mobile, build, security-audit thay đổi và cập nhật Graphify.
