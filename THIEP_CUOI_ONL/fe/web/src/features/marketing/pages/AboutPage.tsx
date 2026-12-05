import { useRef } from "react";
import { AboutCinematicHero } from "../about/AboutCinematicHero";
import { AboutBrandSections } from "../about/AboutBrandSections";
import { AboutEditorShowcase } from "../about/AboutEditorShowcase";
import { AboutFinalCta } from "../about/AboutFinalCta";
import { useAboutMotion } from "../about/useAboutMotion";
import { usePublicMetadata } from "../usePublicMetadata";
import "../../../styles/lovea-about-reference.css";

export function AboutPage() {
  const page = useRef<HTMLDivElement>(null);
  useAboutMotion(page);
  usePublicMetadata("Câu chuyện của Lovea", "/ve-lovea", "Mỗi lời mời không chỉ là một tấm thiệp, mà còn là một câu chuyện tình yêu được kể bằng sự tinh tế.");
  return <div ref={page} className="lovea-marketing lovea-public-page lovea-about-page">
    <AboutCinematicHero />
    <AboutBrandSections />
    <AboutEditorShowcase />
    <AboutFinalCta />
  </div>;
}
