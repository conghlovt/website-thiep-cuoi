import { createDefaultPageSettings } from '../features/lovea-editor/loveaAutosave';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import type { LoveaNodeOverride, LoveaPageSettings } from '../features/lovea-editor/loveaTypes';
import { isLoveaCanvasEngine } from '../utils/loveaIdentity';
import {
  applyDesignStateToCanvas,
  injectLoveaEditorStyles,
  setupLoveaCinematicReveals,
  scanLoveaNodes,
  stopLoveaSlowAutoScroll,
} from '../features/lovea-editor/loveaCanvasBridge';
import { ChineseLuxuryInvitation } from '../features/invitation/ChineseLuxuryInvitation';
import { INITIAL_EDITOR_DATA, extractShortName, type InvitationEditorData } from '../features/editor/editorConstants';
import {
  bindOpeningAndAutoScroll,
  cleanTemplateWatermarks,
  getTemplateScrollRoot,
  startMotionDemo,
  stopMotionDemo,
  triggerOpenEnvelope,
} from '../features/invitation/templateDomSync';
import { WEDDING_TEMPLATES } from '../services/catalogData';
import { invitationService, type WeddingInvitationDto } from '../services/invitationService';
import { ApiError } from '../services/apiClient';
import { PublicRouteState } from '../components/common/PublicRouteState';
import { findWeddingTemplate, resolvePublicTemplate } from '../services/templateIdentity';
import { guestService } from '../services/guestService';
import { applyEditorGuestGreeting } from '../features/lovea-editor/editorGuestGreeting';
import { disposeEditorCountdown } from '../features/lovea-editor/editorCountdown';
import { PublicInvitationEngagement } from '../features/invitation/PublicInvitationEngagement';
import { installInvitationSurround, resolveInvitationSurround } from '../features/invitation/invitationSurround';
import { usePublicInvitationBranding } from '../services/usePublicPlatform';
import { installPublicLoveaBrand } from '../features/invitation/publicLoveaBrand';

function safeParse(json?: string | null): Partial<InvitationEditorData> | null {
  if (!json) return null;
  try {
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function publicLoadError(error: unknown): 'missing' | 'unavailable' | 'network' {
  if (!(error instanceof ApiError)) return 'network';
  if (error.status === 403 || error.status === 410) return 'unavailable';
  return error.status === 404 ? 'missing' : 'network';
}

/** The retired structured editor has its own renderer. Never show an untouched
 * catalog demo in place of a saved structured invitation or an unknown engine. */
function publishedFormat(editorData?: string): 'canvas' | 'structured' | 'unsupported' {
  if (!editorData) return 'structured'; // Pre-editor invitations only stored DTO fields.
  try {
    const value = JSON.parse(editorData);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return 'unsupported';
    if (isLoveaCanvasEngine(value.engine)) return readPublishedCanvas(editorData) ? 'canvas' : 'unsupported';
    if (value.engine !== undefined) return 'unsupported';
    return ['groomFullName', 'brideFullName', 'groomShortName', 'brideShortName'].some(key => typeof value[key] === 'string') ? 'structured' : 'unsupported';
  } catch { return 'unsupported'; }
}

function readPublishedCanvas(editorData?: string) {
  if (!editorData) return null;
  try {
    const value = JSON.parse(editorData);
    if (!isLoveaCanvasEngine(value?.engine) || !value.settings || !value.designState) return null;
    return { settings: value.settings as LoveaPageSettings, designState: value.designState as Record<string, LoveaNodeOverride>, sourceTemplateId: typeof value.sourceTemplateId === 'string' ? value.sourceTemplateId : undefined, templateCode: typeof value.templateCode === 'string' ? value.templateCode : undefined, manifestVersion: typeof value.manifestVersion === 'string' ? value.manifestVersion : undefined };
  } catch {
    return null;
  }
}

/** Hợp nhất dữ liệu thiệp từ backend vào cấu trúc editor (không làm mất trường nào) */
function mergeFromDto(dto: WeddingInvitationDto): InvitationEditorData {
  const fromEditor = safeParse(dto.editorData) ?? {};
  const wedding = dto.weddingDate ? new Date(dto.weddingDate) : null;
  const pad = (n: number) => String(n).padStart(2, '0');
  const dtoDate =
    wedding && !Number.isNaN(wedding.getTime())
      ? `${wedding.getFullYear()}-${pad(wedding.getMonth() + 1)}-${pad(wedding.getDate())}`
      : undefined;
  const dtoTime =
    wedding && !Number.isNaN(wedding.getTime()) && (wedding.getHours() || wedding.getMinutes())
      ? `${pad(wedding.getHours())}:${pad(wedding.getMinutes())}`
      : undefined;

  const base: InvitationEditorData = {
    ...INITIAL_EDITOR_DATA,
    // Empty legacy fields stay empty; sample people, dates, photos and bank
    // accounts are creation defaults, never a substitute for published data.
    heroPhoto: '', groomPhoto: '', bridePhoto: '', galleryImages: [],
    groomFather: '', groomMother: '', groomAddress: '', brideFather: '', brideMother: '', brideAddress: '',
    ceremonies: [], timelineEvents: [], bankAccounts: [], dresscodeColors: [], rsvpQuestions: [],
    guestReceptionTime: '', banquetTime: '',
    groomFullName: dto.groomName || '',
    brideFullName: dto.brideName || '',
    groomShortName: dto.groomShortName || '',
    brideShortName: dto.brideShortName || '',
    groomBirthOrder: dto.groomBirthOrder || '',
    brideBirthOrder: dto.brideBirthOrder || '',
    brideFirst: dto.brideFirst ?? false,
    date: dtoDate || '',
    time: dtoTime || '',
    partyVenueTitle: dto.venueName || '',
    address: dto.venueAddress || '',
    mapAddress: dto.mapUrl || dto.venueAddress || '',
    customAnnouncementText: dto.invitationMessage || '',
    musicTrackId: dto.musicTrackId || '',
    envelopeGreeting: dto.envelopeGreeting || INITIAL_EDITOR_DATA.envelopeGreeting,
    thankYouNote: dto.thankYouNote || '',
    slug: dto.slug,
  };
  return { ...base, ...fromEditor } as InvitationEditorData;
}

export function InvitationViewPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: branding } = usePublicInvitationBranding(slug);
  const [params] = useSearchParams();
  const [dto, setDto] = useState<WeddingInvitationDto | null>(null);
  const [loadError, setLoadError] = useState<'missing' | 'unavailable' | 'network' | null>(null);
  const [retryRevision, setRetryRevision] = useState(0);
  const [serverTemplateId, setServerTemplateId] = useState<string>();
  const [loadedSlug, setLoadedSlug] = useState<string>();
  const [readyCanvasKey, setReadyCanvasKey] = useState<string>();
  const [canvasErrorKey, setCanvasErrorKey] = useState<string>();
  const [recipient, setRecipient] = useState<string>();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const publicCleanup = useRef<(() => void) | null>(null);

  const skipCover = !slug && params.get('open') === 'true';
  const guestToken = params.get('g') || '';
  const publicRequestKey = `${slug || ''}:${guestToken}:${retryRevision}`;
  const canvasReadinessKey = slug ? publicRequestKey : `${params}:${retryRevision}`;
  const isIframeReady = readyCanvasKey === canvasReadinessKey;
  useEffect(()=>{const doc=iframeRef.current?.contentDocument;if(!isIframeReady||!doc)return;return installPublicLoveaBrand(doc,branding?.watermarkText)},[isIframeReady,branding?.watermarkText]);
  const publishedCanvas = useMemo(() => readPublishedCanvas(dto?.editorData), [dto?.editorData]);
  const publicFormat = slug && dto ? publishedFormat(dto.editorData) : undefined;

  // Public slugs are authoritative server snapshots, never local drafts or query overrides.
  const templateId = slug ? dto?.templateId : params.get('templateId') || undefined;
  const template = useMemo(() => {
    const remote = readPublishedCanvas(dto?.editorData);
    const found = [templateId, remote?.sourceTemplateId, remote?.templateCode, serverTemplateId].map(value => findWeddingTemplate(value)).find(Boolean);
    if (found) return found;
    if (slug) return undefined;
    if (templateId) {
      const raw = templateId.trim();
      const lower = raw.toLowerCase();
      const normalized = lower.replace(/^c(\d+)$/i, 'thiep-cuoi-$1');
      const found = WEDDING_TEMPLATES.find(
        (t) =>
          t.id === raw ||
          t.id.toLowerCase() === lower ||
          t.id === `cl-${raw}` ||
          t.id.toLowerCase() === `cl-${lower}` ||
          t.id.toLowerCase() === `cl-${normalized}` ||
          t.code?.toLowerCase() === lower ||
          t.slug === raw ||
          t.slug.toLowerCase() === lower ||
          t.slug.toLowerCase() === `cl-${lower}` ||
          t.slug.toLowerCase() === `cl-${normalized}` ||
          t.originalSlug.toLowerCase() === lower ||
          t.originalSlug.toLowerCase() === normalized
      );
      if (found) return found;
    }
    return WEDDING_TEMPLATES[0];
  }, [templateId, dto?.editorData, serverTemplateId, slug]);

  const previewData = useMemo(() => {
    if (slug) return null;
    if (params.get('draft') === '1' && template) {
      try {
        return safeParse(localStorage.getItem(`thiepcuoi_draft_${template.id}`));
      } catch {
        return null;
      }
    }
    return safeParse(params.get('editorData'));
  }, [params, template, slug]);

  const guestName = slug ? recipient : params.get('khach') || params.get('guest') || undefined;

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      if (!alive) return;
      setDto(null); setLoadError('network'); setLoadedSlug(publicRequestKey);
      alive = false; controller.abort();
    }, 20000);
    invitationService
      .getPublicInvitation(slug, controller.signal)
      .then(async res => {
        if (!alive) return;
        const valid = res && res.id && res.isPublished !== false;
        if (valid && guestToken) {
          try {
            const context = await guestService.resolve(slug, guestToken, controller.signal);
            if (!alive) return;
            setRecipient(context.greeting);
          } catch (error) {
            if (alive) { setDto(null); setLoadError(publicLoadError(error)); }
            return;
          }
        } else setRecipient(undefined);
        setDto(valid ? res : null);
        if (!valid) { setLoadError('missing'); return; }
        const remote = readPublishedCanvas(res.editorData);
        const direct = [res.templateId, remote?.sourceTemplateId, remote?.templateCode].map(value => findWeddingTemplate(value)).find(Boolean);
        const resolved = direct || await resolvePublicTemplate(res.templateId, controller.signal);
        if (alive) setServerTemplateId(resolved?.id);
      })
      .catch(error => { if (alive) { setDto(null); setLoadError(publicLoadError(error)); } })
      .finally(() => { window.clearTimeout(timeout); if (alive) setLoadedSlug(publicRequestKey); });
    return () => {
      alive = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [slug, guestToken, publicRequestKey, retryRevision]);

  useEffect(() => () => { publicCleanup.current?.(); publicCleanup.current = null; }, [canvasReadinessKey]);
  useEffect(() => {
    if (!template?.demoUrl || (slug && publicFormat !== 'canvas') || isIframeReady || canvasErrorKey === canvasReadinessKey || (slug && loadedSlug !== publicRequestKey)) return;
    const timeout = window.setTimeout(() => setCanvasErrorKey(canvasReadinessKey), 20000);
    return () => window.clearTimeout(timeout);
  }, [template?.demoUrl, publicFormat, isIframeReady, canvasErrorKey, canvasReadinessKey, slug, loadedSlug, publicRequestKey]);

  const data = useMemo<InvitationEditorData>(() => {
    const merged = dto ? mergeFromDto(dto) : { ...INITIAL_EDITOR_DATA };
    const final = previewData ? ({ ...merged, ...previewData } as InvitationEditorData) : merged;
    return {
      ...final,
      groomShortName: final.groomShortName || extractShortName(final.groomFullName),
      brideShortName: final.brideShortName || extractShortName(final.brideFullName),
    };
  }, [dto, previewData]);

  useEffect(() => {
    if (slug && (!dto || loadedSlug !== publicRequestKey)) return;
    const shared = publishedCanvas?.settings.sharedData;
    document.title = `Thiệp cưới ${shared?.groomName || data.groomShortName} & ${shared?.brideName || data.brideShortName}`;
  }, [data.groomShortName, data.brideShortName, publishedCanvas, slug, dto, loadedSlug, publicRequestKey]);

  const handleIframeLoad = () => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      publicCleanup.current?.();
      const timers: number[] = [], disposers: (() => void)[] = [];
      publicCleanup.current = () => { timers.forEach(window.clearTimeout); disposers.forEach(dispose => dispose()); stopMotionDemo(doc); stopLoveaSlowAutoScroll(doc); disposeEditorCountdown(doc); };
      const later = (work: () => void, ms: number) => timers.push(window.setTimeout(() => { if (iframeRef.current?.contentDocument === doc) work(); }, ms));
      cleanTemplateWatermarks(doc);
      const applySurround = () => disposers.push(installInvitationSurround(doc, resolveInvitationSurround({
        doc,
        templateSlug: template?.originalSlug,
        templateColor: template?.colorCode,
        templateAccent: template?.accentColor,
      })));

      const remoteCanvas = readPublishedCanvas(dto?.editorData);
      if (remoteCanvas) {
        // Ưu tiên hiển thị bản Published (publishedDesignState) để tách biệt với các chỉnh sửa nháp chưa xuất bản
        const activeState = remoteCanvas.designState;
        const activeSettings = remoteCanvas.settings;
        const sourceNodes = scanLoveaNodes(doc);
        if (!sourceNodes.length) throw new Error('Source invitation did not load.');

        const applyPublished = () => {
          injectLoveaEditorStyles(
            doc,
            false,
            {
              isAnimationPaused: false,
              animationPreset: activeSettings.animationPreset,
              reduceMotionOnLowEnd: activeSettings.reduceMotionOnLowEnd,
            },
            activeState
          );
          applyDesignStateToCanvas(doc, activeState, activeSettings, false, sourceNodes);
          applyEditorGuestGreeting(doc, guestName || activeSettings.guestGreetingPlaceholder || 'Quý khách');
          applySurround();
        };
        applyPublished();

        // Bắt sự kiện lăn chuột trên iframe để luôn cuộn trơn tru container thiệp
        doc.addEventListener(
          'wheel',
          (ev) => {
            if (doc.documentElement.hasAttribute('data-v5-pending')) return;
            const root = getTemplateScrollRoot(doc);
            if (root && root !== doc.documentElement && root !== doc.body) {
              root.scrollTop += ev.deltaY;
            }
          },
          { passive: true }
        );

        // Gắn sự kiện mở thiệp: mở cánh cổng & phong bì mượt mà, kích hoạt ảnh nở nhẹ
        disposers.push(bindOpeningAndAutoScroll(doc, () => {
          triggerOpenEnvelope(doc);
          if (activeSettings.autoScroll || params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 0 });
          }
        }));

        // Đợi DOM & ảnh tiệc cưới gán xong ổn định trước khi mở màn hình, chống hiện tượng nhảy ảnh cũ
        later(() => {
          applyPublished();
          setReadyCanvasKey(canvasReadinessKey);
          setupLoveaCinematicReveals(doc, false, template?.slug || template?.id);
          if (skipCover || activeSettings.openingEffect === 'direct') {
            triggerOpenEnvelope(doc);
            if (activeSettings.autoScroll || params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
              startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 0 });
            }
          }
        }, 120);

        later(applyPublished, 650);
        later(applyPublished, 1200);
      } else {
        // Bắt sự kiện lăn chuột trên iframe để luôn cuộn trơn tru container thiệp
        doc.addEventListener(
          'wheel',
          (ev) => {
            if (doc.documentElement.hasAttribute('data-v5-pending')) return;
            const root = getTemplateScrollRoot(doc);
            if (root && root !== doc.documentElement && root !== doc.body) {
              root.scrollTop += ev.deltaY;
            }
          },
          { passive: true }
        );

        disposers.push(bindOpeningAndAutoScroll(doc, () => {
          triggerOpenEnvelope(doc);
          if (params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 0 });
          }
        }));
        setupLoveaCinematicReveals(doc, false, template?.slug || template?.id);
        applySurround();
        setReadyCanvasKey(canvasReadinessKey);
        if (skipCover) {
          triggerOpenEnvelope(doc);
          if (params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 0 });
          }
        }
      }
    } catch {
      setCanvasErrorKey(canvasReadinessKey);
    }
  };

  if (slug && loadedSlug !== publicRequestKey) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#65000F]" role="status" aria-label="Đang tải thiệp cưới">
        <span
          className="animate-pulse text-6xl text-[#D6AD60]"
          style={{ fontFamily: "'Noto Serif TC', serif" }}
        >
          囍
        </span>
      </div>
    );
  }

  if (slug && !dto) {
    if (loadError === 'unavailable') return <PublicRouteState standalone title="Thiệp hiện không khả dụng" description="Thiệp có thể đã hết thời gian sử dụng hoặc đường dẫn riêng đã thay đổi. Vui lòng liên hệ người gửi để được hỗ trợ." />;
    return <PublicRouteState standalone title={loadError === 'network' ? 'Chưa tải được thiệp' : 'Không tìm thấy thiệp'} description={loadError === 'network' ? 'Kết nối chưa sẵn sàng. Vui lòng thử lại để mở đúng thiệp từ đường dẫn của bạn.' : 'Đường dẫn này không tồn tại hoặc thiệp chưa được công khai. Hãy kiểm tra lại đường dẫn với người gửi.'} onRetry={loadError === 'network' ? () => setRetryRevision(value => value + 1) : undefined} />;
  }
  if (slug && !template) return <PublicRouteState standalone title="Chưa mở được mẫu thiệp" description="Chưa xác định được mẫu tương ứng với thiệp này. Vui lòng thử lại hoặc kiểm tra với người gửi." onRetry={() => setRetryRevision(value => value + 1)} />;
  if (publicFormat === 'unsupported') return <PublicRouteState standalone title="Chưa đọc được dữ liệu thiệp" description="Dữ liệu đã lưu chưa tương thích. Vui lòng liên hệ người gửi để kiểm tra lại bản thiệp; nội dung đã lưu vẫn được giữ nguyên." />;

  const mode = params.get('mode');
  const watermark = dto && branding?.watermarkText ? <footer className="bg-[#fff8ef] px-3 py-3 text-center text-xs text-[#790c24]"><a href="/">{branding.watermarkText}</a></footer> : null;
  const activeDemoUrl = publishedCanvas?.manifestVersion?.startsWith('admin-v1-') && template?.demoUrl.includes('/document')
    ? template.demoUrl.replace(/version=\d+/, `version=${publishedCanvas.manifestVersion.slice(9)}`) : template?.demoUrl;
  if (canvasErrorKey === canvasReadinessKey) return <PublicRouteState standalone title="Chưa tải được nội dung thiệp" description="Mẫu gốc chưa sẵn sàng. Hãy thử tải lại để xem đúng nội dung đã xuất bản." onRetry={() => setRetryRevision(value => value + 1)} />;

  if (activeDemoUrl && (slug ? publicFormat === 'canvas' : mode !== 'react')) {
    const iframeParams = new URLSearchParams();
    if (skipCover) iframeParams.set('open', 'true');
    if (!slug && guestName) iframeParams.set('khach', guestName);
    const iframeQuery = iframeParams.toString();
    const iframeSrc = iframeQuery ? `${activeDemoUrl}?${iframeQuery}` : activeDemoUrl;

    return (
      <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#1f0b0e]">
        {!isIframeReady && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#1f0b0e] text-white">
            <div className="relative mb-4 flex items-center justify-center">
              <div className="h-14 w-14 animate-spin rounded-full border-2 border-rose-400/20 border-t-[#e11d48]" />
              <span className="absolute text-2xl font-serif text-amber-200">囍</span>
            </div>
            <p className="font-serif text-base font-semibold tracking-wider text-rose-100">
              {'Đang mở thiệp cưới...'}
            </p>
            <p className="mt-1 text-xs text-rose-200/60">Gửi trọn yêu thương & hạnh phúc trăm năm</p>
          </div>
        )}

        <iframe
          ref={iframeRef}
          key={`${dto?.id || template?.id}-${skipCover ? 'open' : 'cover'}:${retryRevision}`}
          src={iframeSrc}
          title={`Thiệp cưới - ${template?.name}`}
          style={{
            opacity: isIframeReady ? 1 : 0,
            transition: 'opacity 0.35s ease',
          }}
          className="h-full w-full border-0 bg-white"
          allow="autoplay; fullscreen"
          onLoad={handleIframeLoad}
          onError={() => setCanvasErrorKey(canvasReadinessKey)}
        />
        {<PublicInvitationEngagement key={`${dto?.id || template?.id}:${retryRevision}`} settings={publishedCanvas?.settings || { ...createDefaultPageSettings(template!), rsvpEnabled: data.showRsvp, wishesEnabled: data.showGuestbook }} invitationId={dto?.id} demo={!dto} guestToken={guestToken || undefined} recipient={guestName} iframe={iframeRef} ready={isIframeReady} />}
      </div>
    );
  }

  return (
    <>
    <ChineseLuxuryInvitation
      key={dto?.id || template?.id}
      data={data}
      template={template}
      invitationId={dto?.id}
      guestToken={guestToken || undefined}
      lunarDateLabel={dto?.lunarDateLabel}
      musicUrl={dto?.musicUrl}
      guestName={guestName}
    />
    {watermark}
    </>
  );
}
