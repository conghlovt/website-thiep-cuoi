import { Check, Crown, Gift, Heart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getFaqItems,
  getPricingComparisonRows,
  getPricingPlans,
} from "../../../services/catalogService";
import { formatVnd } from "../loveaMarketingData";
import { publicCatalogCopy } from "../publicCatalogCopy";
import { PublicClosing, PublicFaq, PublicHero } from "./PublicPageParts";
import { usePublicMetadata } from "../usePublicMetadata";

export function PlansPage() {
  usePublicMetadata(
    "Bảng giá linh hoạt cho mọi nhu cầu",
    "/bang-gia",
    "So sánh các gói thiệp cưới Lovea và chọn tính năng phù hợp với ngày cưới của hai bạn.",
  );
  const plans = getPricingPlans();
  return (
    <div className="lovea-marketing lovea-public-page">
      <PublicHero
        title="Bảng giá linh hoạt cho mọi nhu cầu"
        description="Bắt đầu với một lời mời miễn phí. Chọn thêm không gian lưu giữ hình ảnh và những tính năng phù hợp khi hai bạn cần."
      >
        <div className="lovea-actions">
          <Link className="lovea-button" to="/mau-thiep">
            Tạo thiệp ngay <ArrowRight size={17} />
          </Link>
          <Link className="lovea-button lovea-button--outline" to="/ho-tro">
            Tìm hiểu tính năng
          </Link>
        </div>
      </PublicHero>
      <section
        className="lovea-container lovea-page-section"
        aria-labelledby="lovea-plan-heading"
      >
        <h2 id="lovea-plan-heading" className="lovea-page-center">
          Chọn gói dành cho hai bạn
        </h2>
        <div className="lovea-full-plan-grid">
          {plans.map((plan) => {
            const Icon =
              plan.code === "FREE"
                ? Gift
                : plan.code === "BASIC"
                  ? Heart
                  : Crown;
            return (
              <article
                key={plan.code}
                className={`lovea-full-plan${plan.isPopular ? " is-featured" : ""}`}
              >
                <Icon size={30} />
                <h3>{plan.name}</h3>
                <strong>{formatVnd(plan.priceVnd)}</strong>
                <p>{publicCatalogCopy(plan.subtitle)}</p>
                <ul>
                  <li>
                    <Check size={16} />
                    {plan.maxInvitations} thiệp / website cưới
                  </li>
                  <li>
                    <Check size={16} />
                    Tối đa {plan.maxPhotos} ảnh
                  </li>
                  <li>
                    <Check size={16} />
                    Lưu trữ {plan.storageDuration}
                  </li>
                  {plan.features
                    .filter((feature) => !feature.includes("phản hồi dưới"))
                    .map((feature) => (
                      <li key={feature}>
                        <Check size={16} />
                        {publicCatalogCopy(feature)}
                      </li>
                    ))}
                </ul>
                <Link
                  className="lovea-button"
                  to={plan.code === "FREE" ? "/mau-thiep" : "/dang-ky"}
                >
                  {plan.code === "FREE"
                    ? "Bắt đầu miễn phí"
                    : "Tạo tài khoản để bắt đầu"}
                  <ArrowRight size={16} />
                </Link>
              </article>
            );
          })}
        </div>
        <p className="lovea-plan-note">
          Giá và giới hạn theo cấu hình gói hiện tại. Trang này không thực hiện
          thanh toán hoặc tự nâng cấp tài khoản.
        </p>
      </section>
      <section className="lovea-container lovea-page-section">
        <h2>So sánh chi tiết các gói</h2>
        <div
          className="lovea-comparison-scroll"
          role="region"
          aria-label="Bảng so sánh, có thể cuộn ngang trên điện thoại"
          tabIndex={0}
        >
          <table className="lovea-comparison">
            <caption className="lovea-visually-hidden">
              So sánh tính năng gói Free, Basic và Premium
            </caption>
            <thead>
              <tr>
                <th scope="col">Tính năng</th>
                {plans.map((plan) => (
                  <th scope="col" key={plan.code}>
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {getPricingComparisonRows().map((row) => (
                <tr key={row.featureName}>
                  <th scope="row">{publicCatalogCopy(row.featureName)}</th>
                  {[row.freeValue, row.basicValue, row.premiumValue].map(
                    (value, index) => (
                      <td key={index}>
                        {typeof value === "boolean" ? (
                          value ? (
                            <>
                              <Check size={18} aria-hidden="true" />
                              <span className="lovea-visually-hidden">Có</span>
                            </>
                          ) : (
                            "Không"
                          )
                        ) : (
                          publicCatalogCopy(value)
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="lovea-container lovea-page-section lovea-faq-layout">
        <div>
          <h2>Câu hỏi thường gặp về bảng giá</h2>
          <p>Tìm hiểu thêm trước khi lựa chọn.</p>
        </div>
        <PublicFaq
          items={getFaqItems().filter((item) => item.category === "PRICING")}
        />
      </section>
      <PublicClosing title="Bắt đầu ngay hôm nay." />
    </div>
  );
}
