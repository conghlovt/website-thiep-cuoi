import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getCineLovePageBySlug } from '../features/cinelove-editor/cineLoveAutosave';
import type { CineLoveNodeOverride, CineLovePageSettings } from '../features/cinelove-editor/cineLoveTypes';
import {
  applyDesignStateToCanvas,
  injectCineLoveEditorStyles,
  setupCineLoveCinematicReveals,
} from '../features/cinelove-editor/cineLoveCanvasBridge';
import { ChineseLuxuryInvitation } from '../features/invitation/ChineseLuxuryInvitation';
import { INITIAL_EDITOR_DATA, extractShortName, type InvitationEditorData } from '../features/editor/editorConstants';
import {
  bindOpeningAndAutoScroll,
  cleanTemplateWatermarks,
  getTemplateScrollRoot,
  startMotionDemo,
  triggerOpenEnvelope,
} from '../features/invitation/templateDomSync';
import { WEDDING_TEMPLATES } from '../services/catalogData';
import { invitationService, type WeddingInvitationDto } from '../services/invitationService';
import { ApiError } from '../services/apiClient';
import { PublicRouteState } from '../components/common/PublicRouteState';
import { findWeddingTemplate, resolvePublicTemplate } from '../services/templateIdentity';

function safeParse(json?: string | null): Partial<InvitationEditorData> | null {
  if (!json) return null;
  try {
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function readPublishedCanvas(editorData?: string) {
  if (!editorData) return null;
  try {
    const value = JSON.parse(editorData);
    if (value?.engine !== 'CINELOVE_CANVAS_V1' || !value.settings || !value.designState) return null;
    return { settings: value.settings as CineLovePageSettings, designState: value.designState as Record<string, CineLoveNodeOverride>, sourceTemplateId: typeof value.sourceTemplateId === 'string' ? value.sourceTemplateId : undefined, templateCode: typeof value.templateCode === 'string' ? value.templateCode : undefined };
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
    groomFullName: dto.groomName || INITIAL_EDITOR_DATA.groomFullName,
    brideFullName: dto.brideName || INITIAL_EDITOR_DATA.brideFullName,
    groomShortName: dto.groomShortName || '',
    brideShortName: dto.brideShortName || '',
    groomBirthOrder: dto.groomBirthOrder || INITIAL_EDITOR_DATA.groomBirthOrder,
    brideBirthOrder: dto.brideBirthOrder || INITIAL_EDITOR_DATA.brideBirthOrder,
    brideFirst: dto.brideFirst ?? false,
    date: dtoDate || INITIAL_EDITOR_DATA.date,
    time: dtoTime || INITIAL_EDITOR_DATA.time,
    partyVenueTitle: dto.venueName || INITIAL_EDITOR_DATA.partyVenueTitle,
    address: dto.venueAddress || INITIAL_EDITOR_DATA.address,
    mapAddress: dto.mapUrl || dto.venueAddress || INITIAL_EDITOR_DATA.mapAddress,
    customAnnouncementText: dto.invitationMessage || INITIAL_EDITOR_DATA.customAnnouncementText,
    musicTrackId: dto.musicTrackId || INITIAL_EDITOR_DATA.musicTrackId,
    envelopeGreeting: dto.envelopeGreeting || INITIAL_EDITOR_DATA.envelopeGreeting,
    thankYouNote: dto.thankYouNote || INITIAL_EDITOR_DATA.thankYouNote,
    slug: dto.slug,
  };
  return { ...base, ...fromEditor } as InvitationEditorData;
}

export function InvitationViewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const [dto, setDto] = useState<WeddingInvitationDto | null>(null);
  const [loading, setLoading] = useState(Boolean(slug));
  const [loadError, setLoadError] = useState<'missing' | 'network' | null>(null);
  const [retryRevision, setRetryRevision] = useState(0);
  const [serverTemplateId, setServerTemplateId] = useState<string>();
  const [loadedSlug, setLoadedSlug] = useState<string>();
  const [isIframeReady, setIsIframeReady] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const skipCover = params.get('open') === 'true';

  // Kiểm tra xem slug có thuộc Page CineLove đã tạo trong hệ thống hay không
  const cineLovePage = useMemo(() => {
    if (!slug) return null;
    return getCineLovePageBySlug(slug);
  }, [slug]);

  const templateId =
    params.get('templateId') ||
    cineLovePage?.publishedSourceTemplateId || cineLovePage?.sourceTemplateId ||
    dto?.templateId ||
    slug;
  const template = useMemo(() => {
    const remote = readPublishedCanvas(dto?.editorData);
    const found = [templateId, cineLovePage?.publishedTemplateCode, cineLovePage?.templateCode, remote?.sourceTemplateId, remote?.templateCode, serverTemplateId].map(value => findWeddingTemplate(value)).find(Boolean);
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
  }, [templateId, cineLovePage?.publishedTemplateCode, cineLovePage?.templateCode, dto?.editorData, serverTemplateId, slug]);

  const previewData = useMemo(() => {
    if (params.get('draft') === '1' && template) {
      try {
        return safeParse(localStorage.getItem(`thiepcuoi_draft_${template.id}`));
      } catch {
        return null;
      }
    }
    return safeParse(params.get('editorData'));
  }, [params, template]);

  const guestName = params.get('khach') || params.get('guest') || undefined;

  useEffect(() => {
    if (!slug || cineLovePage) {
      setLoading(false);
      return;
    }
    let alive = true;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    setServerTemplateId(undefined);
    invitationService
      .getPublicInvitation(slug)
      .then(async res => {
        if (!alive) return;
        const valid = res && res.id && res.isPublished !== false;
        setDto(valid ? res : null);
        if (!valid) { setLoadError('missing'); return; }
        const remote = readPublishedCanvas(res.editorData);
        const direct = [res.templateId, remote?.sourceTemplateId, remote?.templateCode].map(value => findWeddingTemplate(value)).find(Boolean);
        const resolved = direct || await resolvePublicTemplate(res.templateId, controller.signal);
        if (alive) setServerTemplateId(resolved?.id);
      })
      .catch(error => { if (alive) { setDto(null); setLoadError(error instanceof ApiError && [404,410].includes(error.status) ? 'missing' : 'network'); } })
      .finally(() => { if (alive) { setLoadedSlug(slug); setLoading(false); } });
    return () => {
      alive = false;
      controller.abort();
    };
  }, [slug, cineLovePage, retryRevision]);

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
    if (slug && !cineLovePage && (!dto || loadedSlug !== slug)) return;
    if (cineLovePage) {
      document.title = cineLovePage.publishedSettings?.pageName || cineLovePage.settings.pageName;
    } else {
      document.title = `Thiệp cưới ${data.groomShortName} & ${data.brideShortName}`;
    }
  }, [cineLovePage, data.groomShortName, data.brideShortName, slug, dto, loadedSlug]);

  const handleIframeLoad = () => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      cleanTemplateWatermarks(doc);

      const remoteCanvas = readPublishedCanvas(dto?.editorData);
      if (cineLovePage || remoteCanvas) {
        // Ưu tiên hiển thị bản Published (publishedDesignState) để tách biệt với các chỉnh sửa nháp chưa xuất bản
        const activeState = cineLovePage ? cineLovePage.publishedDesignState || cineLovePage.designState : remoteCanvas!.designState;
        const activeSettings = cineLovePage ? cineLovePage.publishedSettings || cineLovePage.settings : remoteCanvas!.settings;

        const applyPublished = () => {
          injectCineLoveEditorStyles(
            doc,
            false,
            {
              isAnimationPaused: false,
              animationPreset: activeSettings.animationPreset,
              reduceMotionOnLowEnd: activeSettings.reduceMotionOnLowEnd,
            },
            activeState
          );
          applyDesignStateToCanvas(doc, activeState, activeSettings, false);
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
        bindOpeningAndAutoScroll(doc, () => {
          triggerOpenEnvelope(doc);
          if (activeSettings.autoScroll || params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 1400 });
          }
        });

        // Đợi DOM & ảnh tiệc cưới gán xong ổn định trước khi mở màn hình, chống hiện tượng nhảy ảnh cũ
        window.setTimeout(() => {
          applyPublished();
          setIsIframeReady(true);
          setupCineLoveCinematicReveals(doc, false, template?.slug || template?.id);
          if (skipCover || activeSettings.openingEffect === 'direct') {
            triggerOpenEnvelope(doc);
            if (activeSettings.autoScroll || params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
              startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 1400 });
            }
          }
        }, 120);

        window.setTimeout(applyPublished, 650);
        window.setTimeout(applyPublished, 1200);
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

        bindOpeningAndAutoScroll(doc, () => {
          triggerOpenEnvelope(doc);
          if (params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 1200 });
          }
        });
        setupCineLoveCinematicReveals(doc, false, template?.slug || template?.id);
        setIsIframeReady(true);
        if (skipCover) {
          triggerOpenEnvelope(doc);
          if (params.get('demo') === '1' || params.get('autoscroll') === '1' || params.get('play') === 'true') {
            startMotionDemo(doc, { speed: 34, delayAfterOpenMs: 1200 });
          }
        }
      }
    } catch {
      setIsIframeReady(true);
    }
  };

  if (loading || (slug && !cineLovePage && loadedSlug !== slug)) {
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

  if (slug && !cineLovePage && !dto) {
    return <PublicRouteState standalone title={loadError === 'network' ? 'Chưa tải được thiệp' : 'Không tìm thấy thiệp'} description={loadError === 'network' ? 'Kết nối chưa sẵn sàng. Vui lòng thử lại để mở đúng thiệp từ đường dẫn của bạn.' : 'Đường dẫn này không tồn tại hoặc thiệp chưa được công khai. Hãy kiểm tra lại đường dẫn với người gửi.'} onRetry={loadError === 'network' ? () => setRetryRevision(value => value + 1) : undefined} />;
  }
  if (slug && !template) return <PublicRouteState standalone title="Chưa mở được mẫu thiệp" description="Chưa xác định được mẫu tương ứng với thiệp này. Vui lòng thử lại hoặc kiểm tra với người gửi." onRetry={() => setRetryRevision(value => value + 1)} />;

  // Nếu trang thiệp ở trạng thái tạm khóa (expired)
  if (cineLovePage && cineLovePage.settings.status === 'expired') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-950 p-6 text-center text-white">
        <h1 className="text-2xl font-bold">Trang thiệp cưới này hiện đã tạm khóa</h1>
        <p className="mt-2 max-w-md text-xs text-gray-400">
          Chủ nhân của tấm thiệp đã chuyển trạng thái thiệp sang tạm khóa hoặc hết hạn hiển thị.
        </p>
        <Link
          to="/pages"
          className="mt-5 rounded-full bg-[#e11d48] px-5 py-2 text-xs font-semibold text-white"
        >
          Quản lý thiệp của tôi
        </Link>
      </div>
    );
  }

  const mode = params.get('mode');
  const activeDemoUrl = cineLovePage?.publishedRevision != null ? template?.demoUrl : cineLovePage?.demoUrl || template?.demoUrl;

  if (activeDemoUrl && mode !== 'react') {
    const iframeParams = new URLSearchParams();
    if (skipCover) iframeParams.set('open', 'true');
    if (guestName) iframeParams.set('khach', guestName);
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
              {cineLovePage?.settings.pageName || 'Đang mở thiệp cưới...'}
            </p>
            <p className="mt-1 text-xs text-rose-200/60">Gửi trọn yêu thương & hạnh phúc trăm năm</p>
          </div>
        )}

        <iframe
          ref={iframeRef}
          key={`${cineLovePage?.pageId || template?.id}-${skipCover ? 'open' : 'cover'}`}
          src={iframeSrc}
          title={`Thiệp cưới - ${cineLovePage?.settings.pageName || template?.name}`}
          style={{
            opacity: isIframeReady ? 1 : 0,
            transition: 'opacity 0.35s ease',
          }}
          className="h-full w-full border-0 bg-white"
          allow="autoplay; fullscreen"
          onLoad={handleIframeLoad}
        />
      </div>
    );
  }

  return (
    <ChineseLuxuryInvitation
      data={data}
      template={template}
      invitationId={dto?.id}
      lunarDateLabel={dto?.lunarDateLabel}
      musicUrl={dto?.musicUrl}
      guestName={guestName}
    />
  );
}
