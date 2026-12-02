type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

const TONE_DOTS: Record<BadgeTone, { dot: string; text: string }> = {
  neutral: { dot: 'var(--lg-ink-muted)', text: 'var(--lg-ink-secondary)' },
  success: { dot: 'var(--lg-success)', text: 'var(--lg-ink)' },
  warning: { dot: 'var(--lg-warning)', text: 'var(--lg-warning)' },
  danger: { dot: 'var(--lg-danger)', text: 'var(--lg-danger)' },
  info: { dot: 'var(--lg-info)', text: 'var(--lg-info)' },
  accent: { dot: 'var(--lg-ink)', text: 'var(--lg-ink)' },
};

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const s = TONE_DOTS[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
      style={{ color: s.text }}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: s.dot }}
      />
      {label}
    </span>
  );
}
