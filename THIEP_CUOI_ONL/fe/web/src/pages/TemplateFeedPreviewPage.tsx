import { useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { WEDDING_TEMPLATES } from '../services/catalogData';
import { findWeddingTemplate } from '../services/templateIdentity';
import { CineLoveFeedPreview } from '../features/invitation/CineLoveFeedPreview';
import type { WeddingTemplate } from '../types/domain';

export function TemplateFeedPreviewPage() {
  const { slug, templateId } = useParams<{ slug?: string; templateId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const targetSlug = slug || templateId || searchParams.get('template') || 'thiep-cuoi-39';

  const template: WeddingTemplate = useMemo(() => {
    const unified = findWeddingTemplate(targetSlug);
    if (unified) return unified;
    const raw = (targetSlug || '').trim();
    const lower = raw.toLowerCase();
    const normalized = lower.replace(/^c(\d+)$/i, 'thiep-cuoi-$1');
    const found = WEDDING_TEMPLATES.find(
      (t) =>
        t.id === raw ||
        t.id.toLowerCase() === lower ||
        t.id === `cl-${raw}` ||
        t.id.toLowerCase() === `cl-${lower}` ||
        t.id.toLowerCase() === `cl-${normalized}` ||
        t.originalSlug.toLowerCase() === lower ||
        t.originalSlug.toLowerCase() === normalized ||
        t.slug === raw ||
        t.slug.toLowerCase() === lower ||
        t.slug.toLowerCase() === `cl-${lower}` ||
        t.slug.toLowerCase() === `cl-${normalized}` ||
        t.code?.toLowerCase() === lower
    );

    if (found) return found;

    // Default to thiep-cuoi-38 (CineLove flagship)
    return (
      WEDDING_TEMPLATES.find(
        (t) => t.id === 'cl-thiep-cuoi-38' || t.originalSlug === 'thiep-cuoi-38'
      ) || WEDDING_TEMPLATES[0]
    );
  }, [targetSlug]);

  const handleSelectTemplate = (tpl: WeddingTemplate) => {
    navigate(`/editor-template/${tpl.id}`);
  };

  const handleClose = () => {
    navigate('/mau-thiep');
  };

  return (
    <CineLoveFeedPreview
      template={template}
      initialPlayMotionDemo={searchParams.get('play') === 'true'}
      onClose={handleClose}
      onSelectTemplate={handleSelectTemplate}
      isModal={false}
    />
  );
}
