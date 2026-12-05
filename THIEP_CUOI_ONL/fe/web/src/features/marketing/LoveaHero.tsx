import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Heart } from 'lucide-react';
import type { WeddingTemplate } from '../../types/domain';
import { LoveaImage } from './LoveaImage';

export function LoveaHero({ template, onPreview }: { template?: WeddingTemplate; onPreview: (template: WeddingTemplate) => void }) {
  return <section className="lovea-home-ref-hero" aria-labelledby="lovea-title" data-lovea-region="R02">
    <div className="lovea-home-ref-hero-media"><LoveaImage src="/images/covers/v5/CL122/photo.webp" alt="Cặp đôi trong thiệp mẫu CL122 dưới vòm hoa trắng và ánh nắng ấm" width="1024" height="1536" loading="eager" fetchPriority="high" /></div>
    <div className="lovea-home-ref-hero-shade" aria-hidden="true" />
    <div className="lovea-home-ref-wrap lovea-home-ref-hero-content"><div className="lovea-home-ref-hero-copy">
      <h1 id="lovea-title" data-home-ref-reveal><em>Mỗi tình yêu,<br />một thước phim<br />riêng.</em></h1>
      <p data-home-ref-reveal>Tạo thiệp cưới online đẹp, hiện đại và đầy cảm xúc. Lưu giữ câu chuyện tình yêu của bạn bằng một thiệp cưới mang dấu ấn riêng, chỉ trong vài phút.</p>
      <div className="lovea-home-ref-actions" data-home-ref-reveal><Link to="/mau-thiep" className="lovea-home-ref-button lovea-home-ref-button-light">Bắt đầu tạo thiệp <ArrowRight size={16} aria-hidden="true" /></Link>{template && <button type="button" className="lovea-home-ref-button lovea-home-ref-button-outline" onClick={() => onPreview(template)}>Xem thiệp mẫu <ArrowUpRight size={16} aria-hidden="true" /></button>}</div>
      <ul className="lovea-home-ref-promises" aria-label="Trải nghiệm Lovea"><li><Check size={14} aria-hidden="true" />Dễ sử dụng</li><li><Check size={14} aria-hidden="true" />Nhiều mẫu đẹp</li><li><Check size={14} aria-hidden="true" />Tùy chỉnh linh hoạt</li></ul>
    </div></div>
    <div className="lovea-home-ref-hero-note"><Heart size={20} strokeWidth={1.2} aria-hidden="true" /><span>Giữ một khoảnh khắc.<br /><em>Kể cả một chuyện tình.</em></span></div>
    <div className="lovea-home-ref-hero-fade" aria-hidden="true" />
  </section>;
}
