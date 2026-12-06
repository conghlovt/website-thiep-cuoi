import { ArrowRight, BookOpen, Heart, MapPin, Pencil, RefreshCw, Search, UsersRound, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { GuideArticle } from '../../../types/domain';
import { LoveaImage } from '../LoveaImage';
import { SUPPORT_TOPICS } from './supportCopy';

export type SupportArticleLoad = { status: 'loading' } | { status: 'error' } | { status: 'ready'; articles: GuideArticle[] };
const thumbnails: Record<string, { src: string; alt: string }> = {
  'guide-1': { src: '/media/lovea/support/process-editor.webp', alt: 'Trình chỉnh sửa Lovea hiện tại với bảng nội dung và thiệp mẫu' },
  'guide-2': { src: '/images/covers/v5/CL122/photo.webp', alt: 'Cặp đôi dưới vòm hoa trắng trong thiệp mẫu Lovea' },
  'guide-3': { src: '/media/lovea/support/article-rsvp.webp', alt: 'Mục xác nhận tham dự trong thiệp mẫu Lovea' },
  'guide-4': { src: '/media/lovea/about-reference/audience-couple.webp', alt: 'Cặp đôi trong không gian lễ cưới với hoa trắng' },
  'guide-5': { src: '/media/lovea/about-reference/audience-creator.webp', alt: 'Viết lời mời trên giấy cưới màu kem' },
};
const articleIcons = [BookOpen, Pencil, UsersRound, MapPin, Heart];
const displayCategories: Readonly<Record<string, string>> = { 'guide-2': 'Chỉnh sửa & cá nhân hóa', 'guide-4': 'Chia sẻ & dẫn đường', 'guide-5': 'Thiết kế & nội dung' };
const teasers: Readonly<Record<string, string>> = {
  'guide-1': 'Từ chọn mẫu đến xuất bản đường dẫn thiệp của bạn.',
  'guide-2': 'Giữ thông tin chung, lưu bản sao và kiểm tra bố cục mới.',
  'guide-3': 'Thêm khách, gửi link riêng và xem phản hồi tham dự.',
  'guide-4': 'Thêm chỉ đường, tài khoản ngân hàng hoặc ảnh QR.',
  'guide-5': 'Chọn lời mời phù hợp với người thân và bạn bè.',
};
const titles: Readonly<Record<string, string>> = {
  'guide-1': 'Tạo thiệp cưới đầu tiên qua 4 bước',
  'guide-2': 'Đổi mẫu và kiểm tra lại thông tin',
  'guide-3': 'Tạo link khách mời và theo dõi RSVP',
  'guide-4': 'Google Maps và QR mừng cưới',
  'guide-5': 'Viết lời mời cưới ấm áp, trang trọng',
};

export function SupportArticles({ load, articles, query, topic, onReset, onRetry }: {
  load: SupportArticleLoad; articles: GuideArticle[]; query: string; topic: string; onReset: () => void; onRetry: () => void;
}) {
  const selectedTopic = SUPPORT_TOPICS.find(item => item.id === topic);
  return <section className="support-wrap support-articles" id="lovea-support-articles" aria-labelledby="support-articles-title" data-support-region="articles">
    <div className="support-articles-heading support-section-heading" data-support-reveal>
      <div><h2 id="support-articles-title" tabIndex={-1}>Bài viết hỗ trợ</h2><p role="status" aria-live="polite">{load.status === 'loading' ? 'Đang tải hướng dẫn…' : load.status === 'error' ? 'Chưa tải được hướng dẫn.' : `${articles.length} hướng dẫn${query ? ` cho “${query}”` : ', giúp bạn sử dụng Lovea dễ dàng hơn.'}`}</p></div>
      <Link className="support-text-link" to="/huong-dan">Xem tất cả bài viết <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
    {(query || selectedTopic) && <div className="support-active-filters"><span>{selectedTopic?.title || 'Tất cả chủ đề'}{query && ` · ${query}`}</span><button type="button" onClick={onReset}>Xóa bộ lọc <X size={15} aria-hidden="true" /></button></div>}
    <div className="support-article-grid" aria-busy={load.status === 'loading'}>
      {load.status === 'loading' && Array.from({ length: 5 }, (_, index) => <div key={index} className="support-article-skeleton" aria-hidden="true"><span /><i /><i /><i /></div>)}
      {load.status === 'ready' && articles.map(article => {
        const Icon = articleIcons[Number(article.id.split('-')[1]) - 1] || BookOpen;
        const image = thumbnails[article.id] || thumbnails['guide-1'];
        return <Link className="support-article-card" key={article.id} to={`/huong-dan?article=${encodeURIComponent(article.id)}`}>
          <div className="support-article-image"><LoveaImage src={image.src} width="640" height="400" alt={image.alt} loading="lazy" decoding="async" /></div>
          <div className="support-article-copy"><p className="support-article-meta"><Icon size={14} aria-hidden="true" /><span>{displayCategories[article.id] || article.category}</span><span>· {article.readTimeMinutes} phút đọc</span></p><h3>{titles[article.id] || article.title}</h3><p>{teasers[article.id] || article.summary}</p><span className="support-text-link">Đọc hướng dẫn <ArrowRight size={16} aria-hidden="true" /></span></div>
        </Link>;
      })}
    </div>
    {load.status === 'ready' && !articles.length && <div className="support-result-state" role="status"><Search size={30} aria-hidden="true" /><h3>Chưa tìm thấy hướng dẫn phù hợp</h3><p>Thử từ khóa ngắn hơn hoặc xem lại tất cả chủ đề.</p><button type="button" className="support-button" onClick={onReset}>Xóa bộ lọc</button></div>}
    {load.status === 'error' && <div className="support-result-state" role="alert"><BookOpen size={30} aria-hidden="true" /><h3>Chưa tải được bài viết</h3><p>Kiểm tra kết nối rồi thử lại. Các mục hỏi đáp bên dưới vẫn sẵn sàng.</p><button className="support-button" type="button" onClick={onRetry}><RefreshCw size={16} aria-hidden="true" />Thử lại</button></div>}
  </section>;
}
