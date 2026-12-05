import { useNavigate } from "react-router-dom";
import { useRef } from "react";
import { usePageMetadata } from "../hooks/usePageMetadata";
import type { WeddingTemplate } from "../types/domain";
import { LoveaHero } from "../features/marketing/LoveaHero";
import { LoveaCollections } from "../features/marketing/LoveaCollections";
import { HomeReferenceIntro, HomeReferenceEditor, HomeReferenceBenefits, HomeReferenceProcess, HomeReferenceEvents, HomeReferencePricing, HomeReferenceStories, HomeReferenceFaq, HomeReferenceFinalCta } from "../features/marketing/home/HomeReferenceSections";
import { useHomeReferenceMotion } from "../features/marketing/home/useHomeReferenceMotion";
import {
  loveaHeroTemplate,
  loveaAllTemplates,
} from "../features/marketing/loveaMarketingData";
import "../styles/lovea-marketing.css";
import "../styles/lovea-home-reference.css";

interface HomePageProps {
  onPreviewTemplate: (template: WeddingTemplate) => void;
  onSelectTemplate: (template: WeddingTemplate) => void;
  onVideoDemo?: (template: WeddingTemplate) => void;
}

export function HomePage({ onSelectTemplate, onPreviewTemplate }: HomePageProps) {
  const navigate = useNavigate();
  const home = useRef<HTMLDivElement>(null);
  useHomeReferenceMotion(home);
  usePageMetadata({
    title: "Thiệp cưới online, kể câu chuyện của bạn",
    brand: "Lovea",
    canonicalOrigin: window.location.origin,
    description:
      "Cùng Lovea chọn mẫu thiệp cưới, cá nhân hóa lời mời và chia sẻ câu chuyện ngày chung đôi. Khám phá mẫu thật, xem trước và bắt đầu thiết kế.",
    canonicalPath: "/",
  });
  const preview = (template: WeddingTemplate) =>
    navigate(`/template/${template.originalSlug}/preview`);
  return (
    <div
      className="lovea-marketing lovea-home-reference"
      ref={home}
    >
      <LoveaHero template={loveaHeroTemplate} onPreview={preview} />
      <HomeReferenceIntro />
      <LoveaCollections
        templates={loveaAllTemplates}
        onPreview={onPreviewTemplate}
        onSelect={onSelectTemplate}
      />
      <HomeReferenceEditor />
      <HomeReferenceBenefits />
      <HomeReferenceProcess />
      <HomeReferenceEvents />
      <HomeReferencePricing />
      <HomeReferenceStories />
      <HomeReferenceFaq />
      <HomeReferenceFinalCta />
    </div>
  );
}
