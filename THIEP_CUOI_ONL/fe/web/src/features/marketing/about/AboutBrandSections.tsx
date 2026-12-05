import { Camera, CalendarDays, Crown, Gem, Heart, Pencil, type LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { LoveaImage } from "../LoveaImage";
import { ABOUT_MEDIA } from "./AboutCinematicHero";
const values = [
  { icon: Heart, title: "Lời mời có cảm xúc", text: "Truyền tải trọn vẹn tình cảm qua từng chi tiết nhỏ." },
  { icon: Gem, title: "Thiết kế dễ tiếp cận", text: "Để bất kỳ ai cũng có thể tạo nên một tấm thiệp đẹp và ý nghĩa." },
  { icon: Crown, title: "Dấu ấn của riêng bạn", text: "Tạo nên sự khác biệt với những thiết kế độc đáo, mang đậm cá tính." },
];
const audience = [
  { icon: Rings, image: "couple", title: "Các cặp đôi", text: "Tạo thiệp cưới mang dấu ấn câu chuyện tình yêu của bạn.", alt: "Cô dâu và chú rể trong không gian cưới ấm áp" },
  { icon: Camera, image: "studio", title: "Studio cưới", text: "Nâng tầm dịch vụ với những thiết kế chuyên nghiệp.", alt: "Studio cưới với hoa và phông nền màu kem" },
  { icon: CalendarDays, image: "planner", title: "Wedding Planner", text: "Tối ưu công việc với công cụ thiệp cưới hiện đại.", alt: "Bàn tiệc cưới được sắp đặt với hoa trắng và ly pha lê" },
  { icon: Pencil, image: "creator", title: "Người dùng sáng tạo", text: "Thỏa sức sáng tạo, hiện thực hóa mọi ý tưởng độc đáo.", alt: "Đôi tay phác thảo ý tưởng trên giấy" },
];
function Rings({ size = 25 }: ComponentProps<LucideIcon>) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10" cy="16" r="7" /><circle cx="18" cy="16" r="7" /><path d="m9 6 3-3 3 3-3 3Z" /></svg>;
}
function SectionHeading({ children, id }: { children: ReactNode; id: string }) {
  return <h2 id={id} className="about-section-heading"><span>{children}</span></h2>;
}
export function AboutBrandSections() {
  return <>
    <section id="lovea-about-story" tabIndex={-1} className="about-wrap about-story" aria-labelledby="about-story-title">
      <div className="about-story-photo" data-about-reveal="image"><LoveaImage src={ABOUT_MEDIA + "story-envelope.webp"} width="900" height="506" loading="lazy" alt="Phong bì đỏ rượu vang có dấu sáp hình trái tim, nằm trên lụa kem cạnh hoa trắng" /></div>
      <div className="about-story-copy" data-about-reveal="copy"><h2 id="about-story-title">Một nơi dành cho lời mời thật riêng.</h2><p>Lovea được tạo nên từ niềm tin rằng, mỗi đám cưới đều xứng đáng có một lời mời thật đặc biệt — mang dấu ấn riêng của hai bạn, và chạm đến trái tim người nhận.</p></div>
      <blockquote data-about-reveal="quote">“Kể câu chuyện tình yêu bằng một lời mời mang dấu ấn của hai bạn.”<cite>— Lovea</cite></blockquote>
    </section>
    <section className="about-wrap about-values" aria-labelledby="about-values-title"><SectionHeading id="about-values-title">Điều Lovea hướng đến</SectionHeading>
      <div className="about-values-grid">{values.map(({ icon: Icon, title, text }) => <article key={title} data-about-reveal="value"><Icon size={29} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="about-wrap about-audience" aria-labelledby="about-audience-title"><SectionHeading id="about-audience-title">Lovea đồng hành cùng ai?</SectionHeading>
      <div className="about-audience-grid">{audience.map(({ icon: Icon, image, title, text, alt }) => <article className="about-audience-card" key={title} data-about-reveal="audience"><div className="about-audience-surface"><div className="about-audience-photo"><LoveaImage src={ABOUT_MEDIA + "audience-" + image + ".webp"} width="960" height="540" loading="lazy" alt={alt} /></div><div className="about-audience-caption"><Icon size={25} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div></div></article>)}</div>
    </section>
  </>;
}
