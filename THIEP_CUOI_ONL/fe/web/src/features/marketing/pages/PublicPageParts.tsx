import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { LoveaImage } from "../LoveaImage";
import { loveaMedia } from "../loveaMediaManifest";
import { publicCatalogCopy } from "../publicCatalogCopy";
import "../../../styles/lovea-pages.css";

export function PublicDocumentHero({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`lovea-document-masthead ${className}`}><div className="lovea-container">{children}</div></section>;
}

export function PublicHero({
  title,
  description,
  children,
  image = loveaMedia.couple.src,
  imageAlt = "Ảnh cưới dưới vòm hoa trắng",
}: {
  title: string;
  description: string;
  children?: ReactNode;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="lovea-page-hero">
      <div className="lovea-container lovea-page-hero-grid">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
        <div className="lovea-page-hero-art">
          <LoveaImage
            src={image}
            alt={imageAlt}
            width="1024"
            height="1536"
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}

export function PublicClosing({
  title = "Bắt đầu câu chuyện của hai bạn.",
}: {
  title?: string;
}) {
  const { pathname } = useLocation();
  return (
    <section className="lovea-page-closing">
      <div className="lovea-container">
        <h2>{title}</h2>
        <p>Một lời mời riêng, dành cho ngày chung đôi.</p>
        <div className="lovea-actions">
          <Link
            className="lovea-button"
            to={pathname === "/mau-thiep" ? "/ho-tro" : "/mau-thiep"}
          >
            {pathname === "/mau-thiep" ? "Tìm cảm hứng" : "Khám phá mẫu thiệp"}{" "}
            <ArrowRight size={17} />
          </Link>
          <Link
            className="lovea-button lovea-button--outline"
            to={pathname === "/dang-ky" ? "/dang-nhap" : "/dang-ky"}
          >
            {pathname === "/dang-ky" ? "Đăng nhập" : "Tạo tài khoản"}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PublicFaq({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <div className="lovea-faq lovea-page-faq">
      {items.map((item) => (
        <details key={item.question}>
          <summary>
            {publicCatalogCopy(item.question)}
            <span aria-hidden="true">
              <Plus size={16} />
            </span>
          </summary>
          <p>{publicCatalogCopy(item.answer)}</p>
        </details>
      ))}
    </div>
  );
}
