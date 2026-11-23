import { Link } from 'react-router-dom';
import { Check, HelpCircle, Minus, ShieldCheck, Sparkles } from 'lucide-react';
import { usePageMetadata } from '../hooks/usePageMetadata';
import {
  getFeaturedTemplates,
  getPricingComparisonRows,
  getPricingPlans,
} from '../services/catalogService';
import type { WeddingTemplate } from '../types/domain';

interface PricingPageProps {
  onSelectTemplate: (template: WeddingTemplate) => void;
}

export function PricingPage({ onSelectTemplate }: PricingPageProps) {
  usePageMetadata({
    title: 'Bảng giá gói thiệp cưới online & website cưới',
    description:
      'Bảng giá dịch vụ thiệp cưới online minh bạch: Gói Free (0đ), Basic (199.000đ) và Premium (299.000đ). Không phí ẩn, dùng thử miễn phí 3 ngày.',
    canonicalPath: '/bang-gia',
  });

  const plans = getPricingPlans();
  const comparisonRows = getPricingComparisonRows();
  const defaultTemplate = getFeaturedTemplates()[0];

  const renderCellValue = (val: string | boolean) => {
    if (typeof val === 'boolean') {
      return val ? (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Check className="h-3.5 w-3.5" />
        </span>
      ) : (
        <span className="inline-flex h-6 w-6 items-center justify-center text-[#766b68]/50">
          <Minus className="h-4 w-4" />
        </span>
      );
    }
    return <span className="font-semibold text-[#302827]">{val}</span>;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Bảng giá */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#8b5e5e] border border-[#eadfda]">
          <Sparkles className="h-3.5 w-3.5" />
          Trả phí 1 lần duy nhất · Không gia hạn tự động · Không phí ẩn
        </span>
        <h1 className="mt-3 font-serif-heading text-3xl font-bold text-[#302827] sm:text-5xl">
          Bảng giá dịch vụ minh bạch
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[#766b68]">
          Bắt đầu hoàn toàn miễn phí để thiết kế và trải nghiệm thử. Chỉ nâng cấp khi hai bạn thực sự hài lòng với tấm thiệp của mình.
        </p>
      </div>

      {/* 3 Thẻ Gói Dịch Vụ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.code}
            className={`flex flex-col justify-between rounded-3xl border bg-white p-7 ${
              plan.isPopular
                ? 'border-2 border-[#8b5e5e] shadow-xl'
                : 'border-[#eadfda] shadow-xs'
            }`}
          >
            <div>
              {plan.badge && (
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    plan.isPopular
                      ? 'bg-[#8b5e5e] text-white'
                      : 'bg-[#fffaf7] text-[#8b5e5e] border border-[#eadfda]'
                  }`}
                >
                  {plan.badge}
                </span>
              )}

              <h2 className="mt-4 font-serif-heading text-2xl font-bold text-[#302827]">
                {plan.name}
              </h2>
              <p className="mt-1 text-xs text-[#766b68]">{plan.subtitle}</p>

              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="font-serif-heading text-4xl font-bold text-[#302827]">
                  {plan.priceVnd === 0
                    ? '0 VNĐ'
                    : `${plan.priceVnd.toLocaleString('vi-VN')} VNĐ`}
                </span>
                <span className="text-xs text-[#766b68]">/ đã gồm thuế &amp; phí</span>
              </div>

              <div className="mt-5 space-y-2 rounded-2xl bg-[#fffaf7] p-4 text-xs border border-[#eadfda]">
                <div className="flex justify-between">
                  <span className="text-[#766b68]">Thời hạn lưu thiệp:</span>
                  <strong className="text-[#302827]">{plan.storageDuration}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766b68]">Số thiệp được tạo:</span>
                  <strong className="text-[#302827]">{plan.maxInvitations} thiệp</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766b68]">Giới hạn hình ảnh:</span>
                  <strong className="text-[#302827]">{plan.maxPhotos} ảnh</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766b68]">Lượt mở xem tối đa:</span>
                  <strong className="text-[#302827]">
                    {plan.maxViews.toLocaleString('vi-VN')} lượt
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766b68]">Kho mẫu sử dụng:</span>
                  <strong className="text-[#8b5e5e]">{plan.templateAccess}</strong>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs text-[#302827]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8b5e5e]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-4 border-t border-[#eadfda]">
              <button
                type="button"
                onClick={() => onSelectTemplate(defaultTemplate)}
                className={`flex min-h-[46px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  plan.isPopular
                    ? 'bg-[#8b5e5e] text-white hover:bg-[#734b4b]'
                    : 'border border-[#8b5e5e] bg-[#fffaf7] text-[#8b5e5e] hover:bg-[#8b5e5e] hover:text-white'
                }`}
              >
                {plan.priceVnd === 0 ? 'Khám phá mẫu Free' : `Xem mẫu gói ${plan.name}`}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bảng so sánh chi tiết các gói dịch vụ */}
      <div className="overflow-hidden rounded-3xl border border-[#eadfda] bg-white shadow-xs">
        <div className="border-b border-[#eadfda] bg-[#fffaf7] px-6 py-5">
          <h2 className="font-serif-heading text-2xl font-bold text-[#302827]">
            So sánh chi tiết các gói dịch vụ
          </h2>
          <p className="mt-1 text-xs text-[#766b68]">
            Giá niêm yết bằng VNĐ. Bạn có thể nâng cấp từ Free lên Basic hoặc Premium bất cứ lúc nào mà không mất dữ liệu.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#eadfda] bg-[#fffaf7]/60 text-[#302827]">
                <th className="py-4 pr-4 pl-6 font-semibold">Tính năng &amp; Giới hạn</th>
                <th className="px-4 py-4 text-center font-semibold">Free (0đ)</th>
                <th className="bg-[#8b5e5e]/5 px-4 py-4 text-center font-bold text-[#8b5e5e]">
                  Basic (199.000đ)
                </th>
                <th className="px-6 py-4 text-center font-semibold">Premium (299.000đ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eadfda]">
              {comparisonRows.map((row) => (
                <tr key={row.featureName} className="hover:bg-[#fffaf7]/50">
                  <td className="py-3.5 pr-4 pl-6 font-medium text-[#302827]">
                    {row.featureName}
                  </td>
                  <td className="px-4 py-3.5 text-center">{renderCellValue(row.freeValue)}</td>
                  <td className="bg-[#8b5e5e]/5 px-4 py-3.5 text-center">
                    {renderCellValue(row.basicValue)}
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    {renderCellValue(row.premiumValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cam kết hoàn tiền & Chính sách thanh toán */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#eadfda] bg-white p-6 sm:p-8 md:grid-cols-2">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif-heading text-lg font-bold text-[#302827]">
              Cam kết hoàn tiền &amp; Kích hoạt tức thì
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#766b68]">
              Gói dịch vụ được kích hoạt tự động ngay sau khi quét mã VietQR thanh toán. Hoàn tiền 100% trong vòng 7 ngày nếu phát sinh lỗi kỹ thuật hệ thống hoặc thanh toán trùng lặp.
            </p>
            <Link
              to="/phap-ly?tab=refund"
              className="mt-2 inline-block text-xs font-semibold text-[#8b5e5e] underline"
            >
              Xem chi tiết Chính sách thanh toán &amp; hoàn tiền →
            </Link>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fffaf7] text-[#8b5e5e] border border-[#eadfda]">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif-heading text-lg font-bold text-[#302827]">
              Cần tạo nhiều thiệp cho Nhà Trai &amp; Nhà Gái?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#766b68]">
              Với gói Basic (3 thiệp) và Premium (5 thiệp), hai bạn có thể tạo riêng thiệp Nhà Trai, Nhà Gái và tiệc Báo Hỷ với giờ giấc, địa điểm và danh sách khách mời hoàn toàn độc lập.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

