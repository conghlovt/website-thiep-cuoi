# Sửa hiệu ứng click trong video demo của 18 mẫu có bìa

Yêu cầu: video demo cần có con trỏ mô phỏng nhấn mở, sau đó mới tự động cuộn.

Nguyên nhân trong mã: cue hiện chỉ là vòng tròn và được tạo ngay trong onLoad khi iframe còn opacity 0; callback khởi động startMotionDemo chỉ 440ms sau khi cue bắt đầu, chưa chờ cl:cover-open. Bộ khởi động cuộn còn yêu cầu mở tự động lần nữa.

Kế hoạch: đưa vòng đời demo vào effect sau trạng thái iframe sẵn sàng, giữ bìa ngắn để người xem đọc, dựng con trỏ SVG kèm vòng nhấn, tự click một lần. Với bìa V5, chờ cl:cover-open rồi startMotionDemo với autoOpenEnvelope:false. Dọn timer, animation và listener khi đóng/chuyển mẫu; giữ chế độ xem thường không tự mở/cuộn. Reduced motion giữ cue rõ và fade ngắn, bỏ đường bay/nhún.

Nghiệm thu: cả 18 mẫu có pointer/click cue trước lúc mở; không cuộn khi bìa còn đóng/đang mở; mở một lần, cuộn sau khi hoàn tất. Kiểm tra xem thường, đổi/đóng demo, reduced motion và viewport mobile/desktop; build, ảnh render và Graphify.
