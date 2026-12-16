import { PublicContacts } from '../../../components/common/ContactLinks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { usePublicMetadata } from '../usePublicMetadata';
import { SupportHero } from '../support/SupportHero';
import { SupportTopics } from '../support/SupportTopics';
import { SupportProcess } from '../support/SupportProcess';
import { SupportArticles, type SupportArticleLoad } from '../support/SupportArticles';
import { SupportFaq } from '../support/SupportFaq';
import { SUPPORT_FAQS } from '../support/supportCopy';
import { filterSupportArticles, readSupportFilters } from '../support/supportSearch';
import { useSupportMotion } from '../support/useSupportMotion';
import '../../../styles/lovea-support-reference.css';

export function SupportPage() {
  const page = useRef<HTMLDivElement>(null);
  useSupportMotion(page);
  usePublicMetadata('Trung tâm hỗ trợ', '/ho-tro', 'Tìm hướng dẫn tạo thiệp, chỉnh sửa nội dung, gửi lời mời và quản lý phản hồi RSVP trên Lovea.');
  const [params, setParams] = useSearchParams();
  const { query, topic } = readSupportFilters(params);
  const [draft, setDraft] = useState({ query, value: query });
  if (draft.query !== query) setDraft({ query, value: query });
  const input = draft.query === query ? draft.value : query;
  const setInput = (value: string) => setDraft({ query, value });
  const [load, setLoad] = useState<SupportArticleLoad>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    import('../support/loadSupportArticles').then(module => {
      const articles = module.getSupportArticles();
      if (active) setLoad({ status: 'ready', articles });
    }).catch(() => { if (active) setLoad({ status: 'error' }); });
    return () => { active = false; };
  }, [attempt]);
  const articles = useMemo(() => filterSupportArticles(load.status === 'ready' ? load.articles : [], query, topic), [load, query, topic]);
  const commit = (nextQuery: string, nextTopic: string, scroll = true) => {
    const next = new URLSearchParams(params);
    const value = nextQuery.trim().slice(0, 120);
    if (value) next.set('q', value); else next.delete('q');
    if (nextTopic) next.set('topic', nextTopic); else next.delete('topic');
    setInput(value);
    if (next.toString() !== params.toString()) setParams(next, { preventScrollReset: true });
    if (scroll) requestAnimationFrame(() => {
      const results = document.getElementById('support-articles-title');
      results?.focus({ preventScroll: true });
      results?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    });
  };
  return <div ref={page} className="lovea-marketing lovea-public-page lovea-support-page">
    <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: 'Trung tâm hỗ trợ Lovea', inLanguage: 'vi', url: new URL('/ho-tro', window.location.origin).href },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Lovea', item: window.location.origin + '/' }, { '@type': 'ListItem', position: 2, name: 'Trung tâm hỗ trợ', item: new URL('/ho-tro', window.location.origin).href }] },
      { '@type': 'FAQPage', mainEntity: SUPPORT_FAQS.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) },
    ] }).replace(/</g, '\\u003c')}</script>
    <SupportHero query={input} onQuery={setInput} onSearch={() => commit(input, topic)} onQuick={value => commit(value, topic)} onClear={() => commit('', topic, false)} />
    <SupportTopics selected={topic} onSelect={value => commit(input, value)} />
    <div className="support-process-section" data-support-region="process"><div className="support-wrap"><SupportProcess /></div></div>
    <SupportArticles load={load} articles={articles} query={query} topic={topic} onReset={() => commit('', '')} onRetry={() => { setLoad({ status: 'loading' }); setAttempt(value => value + 1); }} />
    <section className="support-wrap support-faq-layout" id="support-faq" aria-labelledby="support-faq-title" data-support-region="faq">
      <div className="support-section-heading" data-support-reveal><h2 id="support-faq-title">Câu hỏi thường gặp</h2><p>Những giải đáp trước khi bắt đầu.</p><img className="support-faq-illustration" src="/media/lovea/ivory-stationery.webp" width="1774" height="887" alt="" loading="lazy" aria-hidden="true" /></div>
      <SupportFaq items={SUPPORT_FAQS} />
    </section>
    <section className="support-wrap py-6" aria-labelledby="support-contact">
      <h2 id="support-contact" className="text-xl font-semibold">Liên hệ Lovea</h2>
      <PublicContacts />
    </section>
    <section className="support-wrap support-policy" aria-labelledby="support-policy-title" data-support-region="policy" data-support-reveal>
      <ShieldCheck size={32} strokeWidth={1.5} aria-hidden="true" /><div><h2 id="support-policy-title">Cần tìm hiểu về tài khoản?</h2><p>Đọc chính sách trước khi đăng ký, hoặc trở lại cẩm nang để xem hướng dẫn chi tiết.</p></div><Link className="support-button support-button-outline" to="/phap-ly">Điều khoản &amp; bảo mật <ArrowRight size={17} aria-hidden="true" /></Link>
    </section>
    <section className="support-final" aria-labelledby="support-final-title" data-support-region="cta">
      <div className="support-final-rose" aria-hidden="true"><img src="/media/lovea/catalog-cinema/stationery-scene-mobile.webp" width="900" height="563" alt="" loading="lazy" /></div>
      <div className="support-wrap" data-support-reveal><h2 id="support-final-title">Cùng hoàn thiện lời mời của bạn.</h2><p>Một lời mời riêng, dành cho ngày chung đôi.</p><div className="support-final-actions"><Link className="support-button" to="/mau-thiep">Khám phá mẫu thiệp <ArrowRight size={17} aria-hidden="true" /></Link><Link className="support-button support-button-outline" to="/dang-ky">Tạo tài khoản</Link></div></div>
    </section>
  </div>;
}
