# Thay đổi và dọn mã

Tạo mới: backend plan/{PlanEntitlementService,PlanFeatureException,PlanExceptionHandler,PlanConfiguration,AccountPackageController,OwnerPackageController}, InvitationFeaturesController, V24, các test package/guard/pagination/commerce; web accountPackageService/billingService, CheckoutPage, AccountPackagePanel/TechnicalSupportPanel/InvitationAnalyticsPanel, guestExcel/editorImageExport/publicLoveaBrand; admin CustomerPackagePanel/SupportTicketQueue/PackageMetrics; ba browser regression và tài liệu specs123.

Sửa các điểm tích hợp: WeddingInvitationService/InvitationVersions, GuestService/controller/DTO, RSVP/public guest, OrderService/controller/DTO/entity, AdminCommerceService/AdminCoreService; PlansPage/home pricing/dashboard/router/auth continuation; editor toolbar/slug/history/guest/canvas/export; admin plan/customer/order/types/store; catalog CL08 backend được đồng bộ ảnh mới đã có ở frontend.

Đã loại bỏ bảng giá PRICING_PLANS/PRICING_COMPARISON_ROWS viết cứng, getter và loveaPlans không còn người gọi; OrderService fallback giá; UI/chức năng gift modal, form và nút QR mừng cưới/access QR trong editor; BankGiftSection của renderer structured; generator VietQR mừng cưới; assertion cũ cấm mọi tên gói trên pricing/account. QR thanh toán SePay và video cưới/demo được giữ.

Không xóa ảnh/media/backup hay grant/đơn lịch sử trong đợt pricing này. Một số kiểu/field QR/group của snapshot cũ và giá trị migration lịch sử vẫn giữ để đọc dữ liệu, không tạo tính năng đang bán. Các file seed admin cũ chưa xóa toàn bộ vì còn kiểu/dữ liệu fixture cho kiểm thử; không dùng làm số liệu vận hành. Thêm ExcelJS và html-to-image, chỉ lazy load khi dùng. Chưa gỡ dependency trực tiếp nào. Override giới hạn trong ExcelJS cho unzipper0.12.5 và uuid11.1.1 loại cảnh báo high/critical; npm install loại 103 gói transitive không còn cần theo lockfile. Còn 5 cảnh báo mức vừa của nhánh Node chưa ép nâng cấp khác API; xem SECURITY_CHECKLIST.md.

Workspace đã có nhiều thay đổi từ các nhiệm vụ trước. Không coi toàn bộ git diff là thay đổi của pricing và không ghi đè các sửa ảnh/L08 trước đó. Không có commit/deploy tự động. Các script/log .tmp chỉ phục vụ kiểm tra, không phải runtime.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.

Đã xóa script một lần scripts/pricing-cleanup-editor.py sau khi áp dụng; script không phải thành phần runtime.
