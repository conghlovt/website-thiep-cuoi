import {
  getAllTemplates,
  getGuideArticles,
  getPricingPlans,
} from "../../services/catalogService";

const weddingTemplates = getAllTemplates().filter(
  (template) => template.eventType === "WEDDING",
);
const featuredSlugs = [
  "thiep-cuoi-122",
  "thiep-cuoi-66",
  "thiep-cuoi-74",
  "thiep-cuoi-149",
];
export const loveaTemplates = featuredSlugs.flatMap((slug) => {
  const template = weddingTemplates.find((item) => item.originalSlug === slug);
  return template ? [template] : [];
});
export const loveaHeroTemplate = loveaTemplates[0] ?? weddingTemplates[0];
export const loveaAllTemplates = weddingTemplates;
export const loveaTemplateCount = weddingTemplates.length;
export const loveaPlans = getPricingPlans();
export const loveaGuides = ["guide-5", "guide-4", "guide-3"].flatMap((id) => {
  const article = getGuideArticles().find((item) => item.id === id);
  return article ? [article] : [];
});
export const formatVnd = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value) + "đ";

export const loveaFaqs = [
  {
    question: "Thiệp cưới online là gì?",
    answer:
      "Là một trang thiệp được mở bằng đường dẫn trên điện thoại hoặc máy tính. Hai bạn có thể giới thiệu ngày cưới, ảnh, địa điểm và lời mời trong cùng một không gian.",
  },
  {
    question: "Tôi có thể bắt đầu miễn phí không?",
    answer:
      "Có. Bạn có thể chọn mẫu thuộc gói Free và thử chỉnh sửa. Các quyền lợi, giới hạn và giá nâng cấp được ghi đầy đủ ở trang Bảng giá.",
  },
  {
    question: "Tôi có cần biết thiết kế không?",
    answer:
      "Bạn có thể bắt đầu từ mẫu có sẵn, thay nội dung và xem trước kết quả trong trình chỉnh sửa. Hãy kiểm tra lại tên, ngày lễ và địa điểm trước khi chia sẻ.",
  },
  {
    question: "Tôi có thể xem thử trước khi chọn mẫu không?",
    answer:
      "Có. Chọn “Xem thiệp” ở bất kỳ mẫu nổi bật nào để mở bản demo. Khi thích mẫu, bạn có thể chọn mẫu đó để bắt đầu thiết kế.",
  },
  {
    question: "Tôi gửi thiệp cho khách bằng cách nào?",
    answer:
      "Sau khi hoàn thiện và xuất bản thiệp trong tài khoản của mình, bạn có thể chia sẻ đường dẫn qua ứng dụng nhắn tin. Hướng dẫn chi tiết có trong mục Cẩm nang.",
  },
];
