import { lazy, Suspense, useState } from 'react';
import { Bookmark, Check, Edit3, Eye, Maximize2, Users, X } from 'lucide-react';
import { displayTemplateCode } from '../../utils/displayTemplateCode';
import { generateQrSvgDataUrl } from '../../utils/qrCode';
import type { WeddingTemplate } from '../../types/domain';
import { ModalSurface } from './ModalSurface';
import { TemplateCardLivePreview } from './TemplateCardLivePreview';
import { SaveTemplateButton } from './SaveTemplateButton';
import type { TemplatePreviewMetadata } from './templatePreviewMetadata';
import './template-details.css';

const LoveaFeedPreview = lazy(() => import('../../features/invitation/LoveaFeedPreview')
  .then(module => ({ default: module.LoveaFeedPreview })));

interface InvitationDemoModalProps {
  template: WeddingTemplate | null;
  initialPlayMotionDemo?: boolean;
  onClose: () => void;
  onSelectTemplate?: (template: WeddingTemplate) => void;
}

export function InvitationDemoModal({ template, initialPlayMotionDemo, onClose, onSelectTemplate }: InvitationDemoModalProps) {
  const [viewStep, setViewStep] = useState<'INFO' | 'DEMO'>(initialPlayMotionDemo ? 'DEMO' : 'INFO');
  const [metadata, setMetadata] = useState<TemplatePreviewMetadata | null>(null);
  if (!template) return null;
  if (viewStep === 'DEMO') return <ModalSurface name={`Xem trước mẫu ${template.name}`} focusKey={viewStep} onDismiss={() => setViewStep('INFO')} className="lovea-template-demo-modal">
    <Suspense fallback={<div role="status" className="template-details-loading">Đang tải thiệp…</div>}>
      <LoveaFeedPreview template={template} initialPlayMotionDemo onClose={() => setViewStep('INFO')}
        onSelectTemplate={onSelectTemplate} isModal={false} closeLabel="Quay lại thông tin mẫu" />
    </Suspense>
  </ModalSurface>;

  const qrUrl = generateQrSvgDataUrl(new URL(template.demoUrl, window.location.origin).href);
  const description = template.description.replace(/^(?:Mẫu )?Thiệp cưới online\s+/i, '').trim();
  // Mock usage counts explicitly requested by the user, stable per template.
  const seed = [...template.id].reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 0);
  const views = template.viewsCount || 1200 + seed % 8000;
  const saves = template.likesCount || 80 + seed % 800;
  const users = 320 + seed % 2800;
  const features = [...new Set([...(template.tags || []), ...(template.isBilingual ? ['Đa ngôn ngữ'] : []), ...(metadata?.music ? ['Nhạc nền'] : [])])];

  return <ModalSurface className="lovea-template-info-modal" name={`Chi tiết mẫu ${template.name}`} focusKey={viewStep} onDismiss={onClose}>
    <div className="template-details-dialog">
      <button type="button" className="template-details-close" aria-label="Đóng" onClick={onClose}><X size={21} /></button>
      <div className="template-details-body">
        <div className="template-details-stage">
          <div className="template-details-phone">
            <TemplateCardLivePreview key={template.id} template={template} mode="detail" onMetadata={setMetadata} />
          </div>
          <p>Chạm để mở thiệp và xem chuyển động.</p>
        </div>
        <section className="template-details-info" aria-labelledby="template-details-title">
          <span className="template-details-code">{displayTemplateCode(template.referenceCode || template.code)}</span>
          <h2 id="template-details-title">{template.name}</h2>
          {description && <p className="template-details-description">{description}</p>}
          <p className="template-details-classification">{[template.styleLabel, template.colorLabel].filter(Boolean).join(' · ')}</p>
          <dl className="template-details-stats" aria-label="Thống kê mẫu">
            <div><dt><Eye size={16} />Lượt xem</dt><dd>{views.toLocaleString('vi-VN')}</dd></div>
            <div><dt><Bookmark size={16} />Lượt lưu</dt><dd>{saves.toLocaleString('vi-VN')}</dd></div>
            <div><dt><Users size={16} />Người dùng</dt><dd>{users.toLocaleString('vi-VN')}</dd></div>
          </dl>
          <p className="template-details-opening" data-opening-status={template.hasEnvelopeEffect ? 'with' : 'without'}>
            <Check size={16} aria-hidden="true" />{template.hasEnvelopeEffect ? template.openingEffectLabel || 'Có hiệu ứng mở thiệp' : 'Thiệp mở trực tiếp'}
          </p>
          {!!features.length && <div className="template-details-features"><h3>Có trong mẫu</h3><ul>{features.map(feature => <li key={feature}><Check size={14} aria-hidden="true" />{feature}</li>)}</ul></div>}
          <div className="template-details-extras">
            <div className="template-details-qr"><img src={qrUrl} alt={`Mã QR xem mẫu ${displayTemplateCode(template.referenceCode || template.code)}`} width={68} height={68} /><p>Quét QR để xem<br />trên điện thoại</p></div>
            <div className="template-details-save"><SaveTemplateButton key={template.id} template={template} /></div>
          </div>
        </section>
      </div>
      <footer className="template-details-actions">
        <button type="button" className="template-details-fullscreen" onClick={() => setViewStep('DEMO')}><Maximize2 size={17} />Xem toàn màn hình</button>
        {onSelectTemplate && <button type="button" className="template-details-select" onClick={() => onSelectTemplate(template)}><Edit3 size={17} />Dùng mẫu này</button>}
      </footer>
    </div>
  </ModalSurface>;
}
