import { usePublicSettings } from '../../services/usePublicPlatform';

export function LoveaBrand({ inverted = false }: { inverted?: boolean }) {
  const { data: settings } = usePublicSettings();
  return (
    <span className={`lovea-brand${inverted ? " lovea-brand--inverted" : ""}`}>
      <svg viewBox="0 0 32 30" aria-hidden="true" fill="none">
        <path
          d="M16 26.5 5.5 16.8C-2.4 9.5 7.6-1.1 16 7.8 24.4-1.1 34.4 9.5 26.5 16.8L16 26.5Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
      </svg>
      <span>{settings?.brandName || 'Lovea'}</span>
    </span>
  );
}
