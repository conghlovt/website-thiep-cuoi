import { ArrowRight, BookOpen, Heart, Layers, Pencil, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SUPPORT_TOPICS } from './supportCopy';
const icons = [BookOpen, Pencil, UsersRound, Heart];

export function SupportTopics({ selected, onSelect }: { selected: string; onSelect: (topic: string) => void }) {
  return <section className="support-wrap support-topics" aria-labelledby="support-topics-title" data-support-region="topics">
    <div className="support-section-heading" data-support-reveal><h2 id="support-topics-title">Khám phá trợ giúp theo chủ đề</h2><p>Chọn điều bạn đang cần để tìm hướng dẫn phù hợp.</p></div>
    <div className="support-topic-grid">
      {SUPPORT_TOPICS.map((topic, index) => { const Icon = icons[index]; return <button className="support-topic-card" type="button" key={topic.id} aria-pressed={selected === topic.id} onClick={() => onSelect(selected === topic.id ? '' : topic.id)} data-support-reveal>
        <Icon size={32} strokeWidth={1.5} aria-hidden="true" /><h3>{topic.title}</h3><p>{topic.description}</p><ArrowRight className="support-card-arrow" size={19} aria-hidden="true" />
      </button>; })}
      <Link className="support-topic-card" to="/bang-gia" data-support-reveal><Layers size={32} strokeWidth={1.5} aria-hidden="true" /><h3>Gói dịch vụ</h3><p>Tìm hiểu các gói dịch vụ và lựa chọn phù hợp với nhu cầu.</p><ArrowRight className="support-card-arrow" size={19} aria-hidden="true" /></Link>
    </div>
  </section>;
}
