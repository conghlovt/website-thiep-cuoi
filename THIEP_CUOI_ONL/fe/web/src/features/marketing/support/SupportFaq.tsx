import { useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

export interface SupportFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

interface SupportFaqProps {
  readonly items: readonly SupportFaqItem[];
}

export function SupportFaq({ items }: SupportFaqProps) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const instanceId = `support-faq-${useId()}`;
  const toggle = (id: string) => setExpanded(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  return (
    <div className="support-faq" data-support-reveal>
      {items.map((item, index) => {
        const open = expanded.has(item.id);
        const questionId = `${instanceId}-question-${index}`;
        const answerId = `${instanceId}-answer-${index}`;
        return (
          <article className={`support-faq-item${open ? ' is-open' : ''}`} key={item.id} data-support-faq={item.id}>
            <h3 className="support-faq-heading">
              <button
                className="support-faq-question"
                type="button"
                id={questionId}
                aria-expanded={open}
                aria-controls={answerId}
                onClick={() => toggle(item.id)}
              >
                <span>{item.question}</span>
                <span className="support-faq-icon" aria-hidden="true">{open ? <Minus size={18} /> : <Plus size={18} />}</span>
              </button>
            </h3>
            <div className="support-faq-answer" id={answerId} role="region" aria-labelledby={questionId} hidden={!open}>
              <p>{item.answer}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
