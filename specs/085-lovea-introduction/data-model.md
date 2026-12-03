# Mô hình nội dung marketing — đề xuất

Không có migration/database mới; đây là hợp đồng UI cho lần triển khai sau.

| Entity | Trường chính | Ràng buộc |
|---|---|---|
| FeaturedTemplate | id, code, name, originalSlug, thumbnailUrl, previewTarget, selectAction | Cùng bản ghi danh mục, chỉ mẫu cưới hoạt động; không thay tên/ngày mẫu |
| MarketingMedia | id, role, kind, status, src?, poster?, width, height, alt, objectPosition, templateId?, sourceNote, rightsStatus | available / needs-capture / needs-production / rejected; pending/rejected không có URL phát |
| TrustEvidence | id, label, value?, unit?, verifiedAt?, source?, publicationAllowed | Chỉ render số/nhận xét khi có nguồn và được công khai; giới hạn lượt xem gói không phải số khách |
| PricingSummary | code, name, priceVnd, isPopular, featureSummary, target | Tham chiếu `getPricingPlans()`, không nhân đôi giá |
| GuideSummary | id, title, image, destination, destinationKind | Bài thật hoặc trang cẩm nang, không giả bài chưa có |
| FAQ | id, question, answer, relatedTarget? | Nội dung khớp tính năng/giá đã được xác nhận |

## Trạng thái UI

- Menu: closed → open → closed khi chọn link/Escape.
- FAQ: closed ↔ open; có thể nhiều câu mở.
- Media: poster → loading sau thao tác → playing/error → closed; đóng trả focus và dừng phát.
- Media pending: ảnh + preview thật, không đi vào trạng thái playing.
- Bản nháp/editor: dùng luồng hiện có; chỉ xem landing/video không ghi hay xuất bản thiệp.
