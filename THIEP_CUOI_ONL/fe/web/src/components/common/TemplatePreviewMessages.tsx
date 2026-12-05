import { useId, useRef, useState } from 'react';
import { Eye, EyeOff, MessageCircle, Send, X } from 'lucide-react';
import { useDemoWishes } from '../../features/invitation/useDemoWishes';
import { DEMO_SUBMIT_MESSAGE } from '../../features/invitation/demoFormGuard';
import { FloatingPreviewWishes } from './FloatingPreviewWishes';
import { PREVIEW_MESSAGES_CONFIG, PREVIEW_MESSAGES_STYLE } from '../../features/invitation/previewMessagesConfig';

export function TemplatePreviewMessages({ templateId, active = false }: { templateId: string; active?: boolean }) {
  const { wishes } = useDemoWishes(templateId);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [floatingHidden, setFloatingHidden] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const floatingActive = active && PREVIEW_MESSAGES_CONFIG.floating.enabled && PREVIEW_MESSAGES_CONFIG.floating.visibleByDefault && !open && !floatingHidden;
  return <div className="pointer-events-none absolute inset-0 z-20" data-preview-messages style={PREVIEW_MESSAGES_STYLE}>
    {floatingActive && <FloatingPreviewWishes wishes={wishes} />}
    {active && !open && PREVIEW_MESSAGES_CONFIG.floating.enabled && <button
      type="button" data-wish-toggle aria-pressed={floatingHidden}
      aria-label={floatingHidden ? 'Hiện lời chúc nổi' : 'Ẩn lời chúc nổi'}
      title={floatingHidden ? 'Hiện lời chúc nổi' : 'Ẩn lời chúc nổi'}
      onClick={() => setFloatingHidden(hidden => !hidden)}
      className="preview-liquid-glass pointer-events-auto absolute right-3 bottom-14 grid h-8 w-8 place-items-center rounded-full text-rose-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500">
      {floatingHidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
    </button>}
    {open && <section id={panelId} aria-label="Lời chúc bản xem thử"
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }}
      className="preview-liquid-glass pointer-events-auto absolute inset-x-2 bottom-14 flex max-h-[var(--preview-message-panel-height)] flex-col overflow-hidden rounded-[22px]">
      <div className="flex shrink-0 items-center justify-between border-b border-rose-100 px-3 py-2">
        <h3 className="text-xs font-semibold text-rose-900">{PREVIEW_MESSAGES_CONFIG.copy.title}</h3>
        <button type="button" onClick={close} aria-label="Đóng lời chúc" className="rounded-full p-1 text-rose-700 hover:bg-rose-100"><X className="h-4 w-4" /></button>
      </div>
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2" tabIndex={0} aria-label="Danh sách lời chúc mẫu">
        {wishes.map(wish => <li key={wish.id} className="preview-glass-message rounded-xl px-2.5 py-2 text-xs text-gray-700">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold" style={{ backgroundColor: wish.avatarColor }}>{wish.avatarInitial}</span>
            <span className="font-semibold text-rose-900">{wish.senderName}</span>
          </div>
          <p className="break-words leading-relaxed">{wish.message}</p>
          <p className="mt-1 text-[10px] text-gray-500">{wish.timeAgo}</p>
        </li>)}
      </ul>
      <form className="flex shrink-0 flex-col gap-1 border-t border-white/70 bg-white/30 p-2" onSubmit={event => {
        event.preventDefault();
        setStatus(DEMO_SUBMIT_MESSAGE);
      }}>
        <input value={name} onChange={event => setName(event.target.value)} maxLength={PREVIEW_MESSAGES_CONFIG.limits.senderName}
          aria-label="Tên người gửi lời chúc mẫu" placeholder={PREVIEW_MESSAGES_CONFIG.copy.senderPlaceholder}
          className="preview-glass-field min-w-0 rounded-full border border-white/80 px-3 py-2 text-xs outline-none focus:border-rose-400" />
        <div className="flex gap-1">
        <input autoFocus value={draft} onChange={event => setDraft(event.target.value)} maxLength={PREVIEW_MESSAGES_CONFIG.limits.message}
          aria-label="Nội dung lời chúc mẫu" placeholder={PREVIEW_MESSAGES_CONFIG.copy.composerPlaceholder}
          className="preview-glass-field min-w-0 flex-1 rounded-full border border-white/80 px-3 py-2 text-xs outline-none focus:border-rose-400" />
        <button type="submit" disabled={!draft.trim()} aria-label="Gửi lời chúc mẫu"
          className="preview-liquid-glass preview-liquid-glass--rose inline-flex items-center gap-1 rounded-full px-2 py-2 text-xs text-white disabled:opacity-40"><Send className="h-3 w-3" />{PREVIEW_MESSAGES_CONFIG.copy.confirmLabel}</button>
        </div>
        {status && <p role="alert" className="rounded-lg bg-rose-50 p-2 text-[11px] leading-relaxed text-rose-800">{status}</p>}
      </form>
    </section>}
    <button ref={trigger} type="button" onClick={() => setOpen(value => !value)} aria-label="Mở form gửi lời chúc"
      aria-expanded={open} aria-controls={open ? panelId : undefined}
      className="preview-liquid-glass pointer-events-auto absolute inset-x-3 bottom-3 inline-flex items-center gap-2 rounded-full px-3 py-2 text-rose-800 hover:brightness-105">
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-left text-xs">{PREVIEW_MESSAGES_CONFIG.copy.composerPlaceholder}</span>
      <Send className="h-3.5 w-3.5 shrink-0" />
    </button>
  </div>;
}
