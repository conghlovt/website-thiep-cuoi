# Bảo toàn chuyển động

Mẫu gốc giữ HTML, font, mask, class và runtime mở thiệp. Tài liệu mới dùng `animationPreset: template-default`, hiệu ứng hạt mặc định none và nhạc theo mẫu. Thay ảnh chỉ đổi URL/crop trong khung hiện có. Đổi mẫu tạo thiết kế rỗng, giữ dữ liệu nghiệp vụ và checkpoint mẫu cũ.

Không thay renderer bằng một mẫu generic. Manifest chỉ đọc thông số chuyển động; các node chưa nhận diện được bảo vệ. Scanner lịch đã bỏ thao tác dựng lại DOM khi chỉ đọc cấu trúc; map không còn địa điểm giả mặc định.

Tài liệu tham khảo Motion System của design-vault yêu cầu spring cho mọi chuyển động. Không áp dụng quy tắc đó lên animation đặc trưng của template vì yêu cầu bảo toàn của người dùng có ưu tiên cao hơn. Không cài script hoặc ghi đè AGENTS từ vault.

Đã chạy157×6=942 trạng thái thật: source.nodes bất biến, không đổi metadata animation/duration/delay/easing/mask/clip ngoài thao tác chủ động. Đây là so sánh cấu trúc cùng render, không phải mọi pixel hoặc mọi frame timeline. opening-scroll-flow.json17/17 kiểm tra thao tác mở, cuộn sau mở và reduced-motion; motion-forms-flow.json21/21 kiểm tra per-node motion, restore, giữ transform/mask; audio-migration-flow.json10/10 kiểm tra nhạc/migration. Sáu lượt benchmark sau unmount SPA đều không còn iframe/media phát.

Rà ảnh phát hiện cập nhật guest khiến bìa quay lại ảnh cũ: v5:data từng coi payload thiếu photo là reset. Chỉ cập nhật ảnh khi payload có thuộc tính photo; photo:undefined vẫn khôi phục ảnh gốc. Không đổi choreography. Bằng chứng trước/sau: cover-photo-preview-first.log / cover-photo-preview-fixed.log; kiểm tra lại toàn catalog ở catalog-preview-recheck.json.
