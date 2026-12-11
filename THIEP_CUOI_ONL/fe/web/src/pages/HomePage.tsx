import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { usePageMetadata } from "../hooks/usePageMetadata";
import type { WeddingTemplate } from "../types/domain";
import { LoveaHero } from "../features/marketing/LoveaHero";
import { LoveaCollections } from "../features/marketing/LoveaCollections";
import { HomeReferenceIntro, HomeReferenceEditor, HomeReferenceBenefits, HomeReferenceProcess, HomeReferenceEvents, HomeReferencePricing, HomeReferenceStories, HomeReferenceFaq, HomeReferenceFinalCta } from "../features/marketing/home/HomeReferenceSections";
import { useHomeReferenceMotion } from "../features/marketing/home/useHomeReferenceMotion";
import { featuredSlugs } from "../features/marketing/loveaMarketingData";
import { getAllTemplates, loadPublicTemplateCatalog } from "../services/catalogService";
import "../styles/lovea-marketing.css";
import "../styles/lovea-home-reference.css";

interface HomePageProps {
  onPreviewTemplate: (template: WeddingTemplate) => void;
  onSelectTemplate: (template: WeddingTemplate) => void;
  onLivePreview?: (template: WeddingTemplate) => void;
}

export function HomePage({ onSelectTemplate, onPreviewTemplate }: HomePageProps) {
  const navigate = useNavigate();
  const home = useRef<HTMLDivElement>(null);
  const [catalog, setCatalog] = useState<{ templates: WeddingTemplate[]; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadPublicTemplateCatalog(true).then(() => {
      if (active) setCatalog({ templates: getAllTemplates().filter(template => template.eventType === 'WEDDING') });
    }).catch(() => {
      if (active) setCatalog({ templates: [], error: 'Chưa tải được mẫu thiệp. Vui lòng thử lại.' });
    });
    return () => { active = false; };
  }, [attempt]);
  const templates = catalog?.templates || [];
  const featured = featuredSlugs.flatMap(slug => {
    const template = templates.find(item => item.originalSlug === slug);
    return template ? [template] : [];
  });
  const heroTemplate = featured[0] || templates[0];
  const retryCatalog = () => { setCatalog(undefined); setAttempt(value => value + 1); };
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
      <LoveaHero template={heroTemplate} onPreview={preview} />
      <HomeReferenceIntro templateCount={catalog && !catalog.error ? templates.length : undefined} />
      <LoveaCollections
        templates={templates}
        loading={!catalog}
        error={catalog?.error}
        onRetry={retryCatalog}
        onPreview={onPreviewTemplate}
        onSelect={onSelectTemplate}
      />
      <HomeReferenceEditor template={heroTemplate} />
      <HomeReferenceBenefits />
      <HomeReferenceProcess />
      <HomeReferenceEvents />
      <HomeReferencePricing />
      <HomeReferenceStories templates={featured.length ? featured : templates.slice(0, 4)} />
      <HomeReferenceFaq template={heroTemplate} />
      <HomeReferenceFinalCta />
    </div>
  );
}
