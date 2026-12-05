# UI/API contract

Route `/dashboard/*` là owner workspace, không dùng marketing Header/Footer. Khách có CTA đăng nhập; session loading/error không tiết lộ cache cũ. Các path: overview `/dashboard`, invitations, wedding-profile, websites, wishes, rsvp, plans, favorites, profile, support.

Avatar button trong public header và topbar dashboard mở dropdown tên/email/gói cùng links tổng quan/thiệp/hồ sơ/đăng xuất. Kích hoạt bằng nút native, aria-expanded/controls, Escape trả focus, bấm/focus ngoài đóng.

UserProfile bổ sung avatarUrl optional; ảnh HTTPS Googleusercontent≤2048. GET private RSVP chỉ owner, public wish bốn trường như data-model. Data sources và lỗi không được nhận là zero; nháp/yêu thích cục bộ có nhãn thiết bị. Không có các mục bị loại và không bịa wallet/notifications.
