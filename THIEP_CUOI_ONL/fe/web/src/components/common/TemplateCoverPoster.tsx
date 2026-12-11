import { useState } from 'react';
import type { WeddingTemplate } from '../../types/domain';
import { getWeddingCoverV5 } from '../../features/invitation/weddingCoverV5';

/** Cover artwork only. The live document mounts after an explicit opening action. */
export function TemplateCoverPoster({ template, className, interior = false }: { template: WeddingTemplate; className?: string; interior?: boolean }) {
  const cover = getWeddingCoverV5(template.originalSlug);
  const [fallback, setFallback] = useState(false);
  return <img src={interior ? `/images/template-interiors/${template.originalSlug}.webp` : !fallback && cover ? `/images/covers/v5/${cover.code.replace(/^CL(?=\d)/, 'L')}/preview.jpg` : template.thumbnailUrl}
    alt={`${interior ? 'Nội dung bên trong' : 'Bìa'} thiệp ${template.name}`} width="500" height="735" loading="lazy" decoding="async"
    className={className} onError={() => setFallback(true)} />;
}
