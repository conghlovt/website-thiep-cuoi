import { SearchX } from 'lucide-react';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--lg-glass-subtle)', color: 'var(--lg-ink-muted)' }}
      >
        <SearchX className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold" style={{ color: 'var(--lg-ink)' }}>
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="glass-btn-secondary mt-4 px-4 py-2 text-sm cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
