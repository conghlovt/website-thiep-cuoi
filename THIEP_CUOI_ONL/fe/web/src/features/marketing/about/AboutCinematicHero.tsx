import { ArrowRight } from "lucide-react";
import { LoveaImage } from "../LoveaImage";
export const ABOUT_MEDIA = "/media/lovea/about-reference/";

export function AboutCinematicHero() {
  const explore = () => {
    const story = document.getElementById("lovea-about-story");
    if (!story) return;
    story.focus({ preventScroll: true });
    story.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return <section className="about-hero" aria-labelledby="about-title">
    <div className="about-wrap about-hero-inner"><div className="about-hero-copy">
      <h1 id="about-title"><span>Câu chuyện</span>{" "}<span>của Lovea</span></h1>
      <svg className="about-heart-line" viewBox="0 0 180 65" fill="none" aria-hidden="true"><path pathLength="1" d="M3 52C31 64 69 36 86 21C104 3 87 0 80 17C75 3 58 10 67 25C81 47 115 41 176 20" /></svg>
      <p>Mỗi lời mời không chỉ là một tấm thiệp, mà còn là một câu chuyện tình yêu được kể bằng sự tinh tế.</p>
      <button className="about-button" type="button" onClick={explore}>Khám phá Lovea <ArrowRight size={15} aria-hidden="true" /></button>
    </div></div>
    <figure className="about-hero-scene" data-about-depth="hero">
      <LoveaImage src={ABOUT_MEDIA + "hero-scene.webp"} srcSet={ABOUT_MEDIA + "hero-scene-mobile.webp 900w, " + ABOUT_MEDIA + "hero-scene.webp 1536w"} sizes="(max-width: 640px) 100vw, 65vw" width="1536" height="1024" fetchPriority="high" alt="Ảnh cưới giữa vườn hoa, đặt trong phong bì đỏ rượu vang cùng hoa hồng và dải lụa champagne" />
      <span className="about-wedding-script" aria-hidden="true">Our<br />Wedding</span>
    </figure>
    <img className="about-hero-silk" src={ABOUT_MEDIA + "hero-silk.webp"} width="1800" height="600" alt="" aria-hidden="true" />
  </section>;
}
