export function ConfirmInline({
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  onConfirm,
  onCancel,
  danger = false,
}: {
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm"
      style={{
        backgroundColor: danger ? 'var(--lg-danger-tint)' : 'var(--lg-warning-tint)',
        color: 'var(--lg-ink)',
      }}
    >
      <span className="font-medium">{message}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="glass-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="glass-btn-primary px-3.5 py-1.5 text-xs cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
