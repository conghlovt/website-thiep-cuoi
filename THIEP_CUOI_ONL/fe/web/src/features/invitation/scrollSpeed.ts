/** Older invitations use the original speed when no value was saved. */
export function getScrollSpeed(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(2, Math.max(0.5, value))
    : 1;
}
