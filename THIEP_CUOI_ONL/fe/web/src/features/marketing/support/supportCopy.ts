export const SUPPORT_TOPICS = [
  { id: 'start', category: 'Bắt đầu nhanh', title: 'Bắt đầu sử dụng', description: 'Hướng dẫn tạo tài khoản, làm quen với Lovea và tạo thiệp đầu tiên.' },
  { id: 'edit', category: 'Chỉnh sửa & Đa phương tiện', title: 'Chỉnh sửa thiệp', description: 'Tùy chỉnh nội dung, hình ảnh, màu sắc và bố cục theo công cụ của mẫu.' },
  { id: 'rsvp', category: 'Quản lý khách & RSVP', title: 'Quản lý RSVP', description: 'Theo dõi phản hồi khách mời, số người tham dự và các ghi chú.' },
  { id: 'inspiration', category: 'Cẩm nang cưới', title: 'Cảm hứng ngày cưới', description: 'Gợi ý ý tưởng thiệp, phong cách thiết kế và nội dung hay.' },
] as const;

export const SUPPORT_ARTICLE_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  'guide-1': ['tạo tài khoản', 'đăng ký', 'bắt đầu', 'chọn mẫu', 'xuất bản'],
  'guide-2': ['ảnh', 'hình ảnh', 'font chữ', 'thiết kế', 'đổi mẫu', 'màu sắc', 'cắt ảnh', 'sao lưu'],
  'guide-3': ['RSVP', 'phản hồi', 'khách mời', 'tham dự', 'tên khách', 'lời chúc', 'link khách', 'xưng hô'],
  'guide-4': ['bản đồ', 'Google Maps', 'chỉ đường', 'địa điểm', 'địa chỉ', 'VietQR', 'mừng cưới', 'QR', 'ngân hàng'],
  'guide-5': ['nội dung', 'lời mời', 'cẩm nang', 'cảm hứng', 'bạn bè', 'đồng nghiệp', 'người thân'],
};

export const SUPPORT_FAQS = [
  { id: 'free', question: 'Tạo thiệp cưới online tại đây có miễn phí không?', answer: 'Bạn có thể bắt đầu với gói Free 0đ và những mẫu miễn phí. Xem Bảng giá để đối chiếu lựa chọn hiện có trước khi quyết định gói phù hợp.' },
  { id: 'editing', question: 'Tôi có thể chỉnh sửa thông tin hoặc đổi mẫu sau khi đã xuất bản và gửi link cho khách không?', answer: 'Có. Chỉnh sửa bản nháp, xem trước rồi bấm Xuất bản lại để cập nhật thiệp tại đường dẫn đã gửi. Khi đổi mẫu, hệ thống giữ thông tin chung và tạo bản sao lưu; bạn cần kiểm tra lại chữ, ảnh và bố cục trên mẫu mới.' },
  { id: 'sharing', question: 'Làm sao để gửi thiệp cho khách mời? Khách có cần cài ứng dụng không?', answer: 'Sao chép đường dẫn hoặc mã QR của thiệp và gửi qua ứng dụng bạn thường sử dụng. Khách mở bằng trình duyệt trên điện thoại hoặc máy tính, không cần cài Lovea. Hãy kiểm tra bản đã xuất bản trước khi gửi.' },
  { id: 'responses', question: 'Làm sao tôi biết ai đã xác nhận tham dự (RSVP) và ai đã mở xem thiệp?', answer: 'Mở Phản hồi tham dự trong tài khoản để xem các xác nhận và số người đi cùng. Tổng quan có tổng lượt xem thiệp; hiện chưa có giao diện xác định chính xác từng người đã mở thiệp. Không suy ra việc tham dự chỉ từ lượt xem.' },
  { id: 'privacy', question: 'Danh sách khách mời, số điện thoại và dữ liệu RSVP được bảo mật như thế nào?', answer: 'Danh sách quản lý khách mời và phản hồi RSVP yêu cầu tài khoản chủ thiệp. Lời chúc được cho phép có thể hiển thị công khai trên thiệp. Giữ kín đường dẫn khách mời riêng và đọc Chính sách quyền riêng tư để hiểu cách thông tin được sử dụng.' },
] as const;
