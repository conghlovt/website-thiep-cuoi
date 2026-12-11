/** Mirrors the backend-supported keys; arbitrary strings never become working permissions. */
export const PLAN_FEATURES: Record<string,string> = {
  'invitation.create':'Tạo thiệp','invitation.publish':'Xuất bản thiệp','template.all':'Tất cả mẫu thiệp','template.switch':'Đổi mẫu',
  'invitation.edit':'Chỉnh sửa thiệp','invitation.preview':'Xem trước','invitation.autosave':'Tự động lưu',
  'invitation.animation.cover':'Hiệu ứng mở bìa','invitation.animation.content':'Animation nội dung','media.photo.bulk-replace':'Thay ảnh nhanh',
  'media.album':'Album ảnh','media.music':'Nhạc có sẵn','media.music.external':'Nhạc riêng (VIP)','media.video':'Video cưới','maps.google':'Google Maps',
  'guest.create':'Quản lý khách mời','analytics.rsvp.basic':'Thống kê RSVP cơ bản','invitation.export.image':'Tải thiệp dạng ảnh',
  'invitation.slug.custom':'Tùy chỉnh đường dẫn chung','guest.import.excel':'Nhập Excel','guest.export.excel':'Xuất Excel',
  'analytics.view.basic':'Thống kê lượt xem cơ bản','version.history':'Lịch sử phiên bản','version.history.advanced':'Lịch sử phiên bản nâng cao',
  'version.restore':'Khôi phục phiên bản','guest.link.personal':'Link riêng khách mời','guest.link.bulk':'Tạo link hàng loạt',
  'guest.personalization.advanced':'Cá nhân hóa khách mời nâng cao','invitation.customization.advanced':'Tùy chỉnh giao diện nâng cao',
  'analytics.view.advanced':'Thống kê lượt xem nâng cao','analytics.rsvp.advanced':'Thống kê RSVP nâng cao','support.ticket.create':'Hỗ trợ kỹ thuật',
};
