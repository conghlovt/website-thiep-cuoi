# Kiểm tra avatar vừa thanh menu

Mọi danh tính, token, phản hồi API và hình Google G đều là fixture QA trong profile trình duyệt riêng. Không dùng phiên người dùng, không hoàn tất OAuth và không sửa dữ liệu thật. G chỉ là asset kiểm tra nhánh tải ảnh, không phải avatar mặc định của ứng dụng.

Baseline:18/18 kiểm tra tại390/768/1024/1440px trên Home và dashboard. Trigger72×44px, ảnh36px. Tâm avatar cao hơn CTA/hamburger1,8px trên Home; dashboard0,5px. Không có lỗi tràn menu hay xung đột mở hai menu ở baseline.

Sau sửa:9 độ rộng320/375/390/430/768/1024/1280/1440/1920px, Home và dashboard. Trigger44×44px ởphone≤640px,58×44px ởtablet/desktop; ảnh30×30px và chênh lệch tâm tối đa0px so với CTA/hamburger. Dropdown đủ7 mục, giữ Google refresh;320×568 và844×390 cuộn đến Đăng xuất được.

Kiểm tra thêm: native Tab/Enter/Space/Escape, focus trên hero/giấy sau cuộn, pointer ngoài, đổi giữa avatar và hamburger, giảm chuyển động, tên/email dài, ảnh hỏng/thiếu và initials.

Chrome:57 case đạt từ lượt full; case focus ban đầu dùng đường Shift+Tab không phù hợp nên đọc nhầm node. Recheck bằng native Tab từ logo qua nav đến avatar đạt, giữ scrollY700/outline Wine rõ. Tổng58 case được xác minh; raw failed attempt và recheck giữ riêng. Edge:lượt full cuối58/58 đạt,0 runtime exception. Một lượt Edge trước đó timeout navigation ban đầu, không sửa ứng dụng để vượt kiểm tra.

Hai giả định harness được sửa: chờ220ms sau transition160ms trước khi đo palette; reduced-motion dùng policy toàn dự án0,01ms thay vì0s tuyệt đối. Không thay source cho các khác biệt này. `verification-summary.json` ghi kết luận có trace đến từng lượt.

Hình cuối đã mở xem gồm `final-chrome-home-390.png`, `final-chrome-home-768.png`, `final-chrome-dashboard-1440.png`, `final-chrome-phone-long-identity-broken-photo.png`; menu desktop initials và focus sau cuộn được chụp thêm. Chưa kiểm tra thiết bị vật lý hoặc Safari/Firefox; không đo thêm Performance trong đợt avatar này.
