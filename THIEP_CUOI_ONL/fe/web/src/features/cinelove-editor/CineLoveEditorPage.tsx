import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EditorToolbar } from './EditorToolbar';
import { EditorPanel } from './EditorPanel';
import { EditorModal } from './EditorModal';
import { useEditorViewport } from './useEditorViewport';
import './editor-workspace.css';
import {
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Gift,
  Heart,
  History,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Mail,
  MailOpen,
  MapPin,
  Minus,
  Monitor,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Sliders,
  Smartphone,
  Sparkles,
  Type,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  bindOpeningAndAutoScroll,
  cleanTemplateWatermarks,
  restoreEnvelope,
  setMotionDemoSpeed as setMotionDemoSpeedGlobal,
  setTemplateAudioMuted,
  startMotionDemo,
  stopMotionDemo,
  triggerOpenEnvelope,
} from '../invitation/templateDomSync';
import { WEDDING_TEMPLATES } from '../../services/catalogData';
import type { WeddingTemplate } from '../../types/domain';
import { generateQrSvgDataUrl } from '../../utils/qrCode';
import {
  AUTOSAVE_INTERVAL_MS,
  createDefaultSharedData,
  createOrGetDraftFromTemplate,
  getCineLovePageById,
  getLocalBackupsForPage,
  publishCineLovePage,
  syncPageToServer,
  switchCineLovePageTemplate,
  upsertCineLovePage,
  writeLocalBackup,
} from './cineLoveAutosave';
import {
  applyDesignStateToCanvas,
  bindCineLoveEditorEvents,
  buildGoogleCalendarUrl,
  buildGoogleMapsUrls,
  deriveWeddingDateFields,
  downloadWeddingIcsFile,
  extractInitialSharedDataFromNodes,
  getBankQrImageUrl,
  highlightSelectedNodeOnCanvas,
  injectCineLoveEditorStyles,
  isLikelyAddressOrMapNode,
  openCineLoveGiftQrModal,
  scanCineLoveNodes,
  scrollCanvasPosition,
  scrollCanvasToNode,
  synchronizeSharedDataToOverrides,
  toggleCineLoveEnvelope,
} from './cineLoveCanvasBridge';
import type {
  CineLoveAnimationPreset,
  CineLoveFieldBinding,
  CineLoveLocalBackupEntry,
  CineLoveNodeMeta,
  CineLoveNodeOverride,
  CineLovePageRecord,
  CineLovePageSettings,
  CineLovePhotoCrop,
  CineLoveSaveBadgeState,
  CineLoveSharedData,
} from './cineLoveTypes';

type LeftToolTab =
  | 'quick'
  | 'photos'
  | 'calendar_events'
  | 'audio'
  | 'qrgift'
  | 'text'
  | 'layers'
  | 'templates'
  | 'backups';
type RightInspectorTab = 'node' | 'page';
type StudioTheme = 'warm' | 'light' | 'dark';

const WEDDING_FONTS = [
  { label: 'Mặc định của mẫu thiệp', value: '', sample: 'Trăm Năm Hạnh Phúc' },
  {
    label: 'Cormorant Garamond (Cổ điển)',
    value: 'Cormorant Garamond, serif',
    sample: 'Minh Quân & Bảo Ngọc',
  },
  {
    label: 'Playfair Display (Sang trọng)',
    value: 'Playfair Display, serif',
    sample: 'Save The Date',
  },
  { label: 'Pattaya (Chữ ký mềm mại)', value: 'Pattaya, cursive', sample: 'Thiệp Mời Cưới' },
  {
    label: 'Great Vibes (Viết tay lãng mạn)',
    value: 'Great Vibes, cursive',
    sample: 'Forever & Always',
  },
  {
    label: 'Be Vietnam Pro (Hiện đại, rõ nét)',
    value: 'Be Vietnam Pro, sans-serif',
    sample: 'Trân trọng kính mời',
  },
  {
    label: 'Montserrat (Tối giản thanh lịch)',
    value: 'Montserrat, sans-serif',
    sample: 'WEDDING INVITATION',
  },
  {
    label: 'Noto Serif TC (Song Hỷ truyền thống)',
    value: 'Noto Serif TC, serif',
    sample: 'Lễ Thành Hôn 囍',
  },
];

const WEDDING_COLOR_PALETTE = [
  { hex: '#1f2937', name: 'Than cổ điển' },
  { hex: '#ffffff', name: 'Trắng tinh khôi' },
  { hex: '#991b1b', name: 'Đỏ rượu vang' },
  { hex: '#e11d48', name: 'Hồng Ruby' },
  { hex: '#b45309', name: 'Vàng Hoàng Gia' },
  { hex: '#78350f', name: 'Nâu trầm ấm' },
  { hex: '#1e3a8a', name: 'Xanh Navy' },
  { hex: '#065f46', name: 'Xanh Lá Olive' },
  { hex: '#5b21b6', name: 'Tím Lavender' },
  { hex: '#4b5563', name: 'Xám khói' },
];

const ROMANTIC_TEXT_SUGGESTIONS = [
  {
    category: 'Lời mời trang trọng',
    text: 'Trân trọng kính mời Quý khách đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi.',
  },
  {
    category: 'Lời nhắn ngọt ngào',
    text: 'Sự hiện diện của bạn là món quà ý nghĩa nhất trong ngày trọng đại của chúng mình.',
  },
  {
    category: 'Chuyện tình yêu',
    text: 'Giữa hàng vạn người bước qua nhau, thật may mắn vì chúng mình đã tìm thấy nhau và cùng viết nên chương mới của cuộc đời.',
  },
  {
    category: 'Lời cảm ơn cuối thiệp',
    text: 'Cảm ơn bạn đã luôn yêu thương, đồng hành và gửi những lời chúc tốt đẹp nhất đến vợ chồng mình!',
  },
];

export interface AudioTrackItem {
  key: string;
  title: string;
  artist: string;
  mood: string;
  category: 'vietnam' | 'intl' | 'joyful' | 'classical';
  url: string;
}

const AUDIO_TRACKS: AudioTrackItem[] = [
  // 1. NHẠC CƯỚI VIỆT NAM LÃNG MẠN
  {
    key: 'em-dong-y-i-do',
    title: 'Em Đồng Ý (I Do)',
    artist: 'Đức Phúc x 911',
    mood: 'Lời ước hẹn trăm năm ngọt ngào',
    category: 'vietnam',
    url: '/audio/em-dong-y-i-do.mp3',
  },
  {
    key: 'hon-ca-yeu-duc-phuc',
    title: 'Hơn Cả Yêu',
    artist: 'Đức Phúc',
    mood: 'Tình yêu chân thành, sâu lắng',
    category: 'vietnam',
    url: '/audio/hon-ca-yeu-duc-phuc.mp3',
  },
  {
    key: 'cau-hon-van-mai-huong',
    title: 'Cầu Hôn',
    artist: 'Văn Mai Hương',
    mood: 'Dịu dàng, khoảnh khắc cầu hôn thiêng liêng',
    category: 'vietnam',
    url: '/audio/cau-hon-van-mai-huong.mp3',
  },
  {
    key: 'ngay-minh-chung-doi',
    title: 'Ngày Mình Chung Đôi',
    artist: 'Uyên Linh',
    mood: 'Rộn ràng ngày về chung một mái nhà',
    category: 'vietnam',
    url: '/audio/ngay-minh-chung-doi.mp3',
  },
  {
    key: 'mot-nha-da-lab',
    title: 'Một Nhà',
    artist: 'Da LAB',
    mood: 'Ấm áp, vui tươi, hạnh phúc đời thường',
    category: 'vietnam',
    url: '/audio/mot-nha-da-lab.mp3',
  },
  {
    key: '50-nam-ve-sau',
    title: '50 Năm Về Sau',
    artist: 'Vũ Duy Khánh',
    mood: 'Hẹn ước cùng già đi bên nhau',
    category: 'vietnam',
    url: '/audio/50-nam-ve-sau.mp3',
  },
  {
    key: 'mot-doi',
    title: 'Một Đời',
    artist: 'Trần Đại Nhân',
    mood: 'Sâu lắng, trọn vẹn yêu thương một đời',
    category: 'vietnam',
    url: '/audio/mot-doi.mp3',
  },
  {
    key: 'la-anh',
    title: 'Là Anh',
    artist: 'Phạm Lịch',
    mood: 'Ngọt ngào, cảm xúc thanh xuân',
    category: 'vietnam',
    url: '/audio/la-anh.mp3',
  },

  // 2. NHẠC CƯỚI QUỐC TẾ KINH ĐIỂN
  {
    key: 'beautiful-in-white',
    title: 'Beautiful In White',
    artist: 'Shane Filan',
    mood: 'Kinh điển, lãng mạn xúc động nghẹn ngào',
    category: 'intl',
    url: '/audio/beautiful-in-white.mp3',
  },
  {
    key: 'perfect-ed-sheeran',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    mood: 'Bản tình ca hoàn mỹ của mọi đám cưới',
    category: 'intl',
    url: '/audio/perfect-ed-sheeran.mp3',
  },
  {
    key: 'you-are-the-reason',
    title: 'You Are The Reason',
    artist: 'Calum Scott',
    mood: 'Nồng nàn, tha thiết, đắm say',
    category: 'intl',
    url: '/audio/you-are-the-reason.mp3',
  },
  {
    key: 'cant-help-falling-in-love',
    title: "Can't Help Falling In Love",
    artist: 'Kina Grannis (Acoustic)',
    mood: 'Mộc mạc, sâu lắng, dịu êm',
    category: 'intl',
    url: '/audio/cant-help-falling-in-love-kina-grannis.mp3',
  },
  {
    key: 'my-love-westlife',
    title: 'My Love',
    artist: 'Westlife',
    mood: 'Thanh xuân hoài niệm nồng cháy',
    category: 'intl',
    url: '/audio/my-love-westlife.mp3',
  },
  {
    key: 'i-do-911',
    title: 'I Do',
    artist: '911 Band',
    mood: 'Thánh ca đám cưới kinh điển thế giới',
    category: 'intl',
    url: '/audio/i-do-911.mp3',
  },
  {
    key: 'nothings-going-to-change-my-love',
    title: "Nothing's Gonna Change My Love For You",
    artist: 'George Benson',
    mood: 'Mãi mãi một tình yêu không đổi thay',
    category: 'intl',
    url: '/audio/nothings-going-to-change-my-love-for-you.mp3',
  },
  {
    key: 'grow-old-with-you',
    title: 'Grow Old With You',
    artist: 'Adam Sandler',
    mood: 'Dễ thương, ấm áp cùng nhau già đi',
    category: 'intl',
    url: '/audio/grow-old-with-you.mp3',
  },
  {
    key: 'photograph',
    title: 'Photograph',
    artist: 'Ed Sheeran',
    mood: 'Lưu giữ tình yêu qua từng bức hình',
    category: 'intl',
    url: '/audio/photograph.mp3',
  },
  {
    key: 'thinking-out-loud',
    title: 'Thinking Out Loud',
    artist: 'Ed Sheeran',
    mood: 'Yêu em đến năm chúng ta 70 tuổi',
    category: 'intl',
    url: '/audio/thinking-out-loud.mp3',
  },
  {
    key: 'ordinary-alex-warren',
    title: 'Ordinary',
    artist: 'Alex Warren',
    mood: 'Ấn tượng, cảm xúc dâng trào',
    category: 'intl',
    url: '/audio/ordinary-alex-warren.mp3',
  },
  {
    key: 'i-think-they-call-this-love',
    title: 'I Think They Call This Love',
    artist: 'Elliot James Reay',
    mood: 'Cổ điển, ngọt ngào retro những năm 60',
    category: 'intl',
    url: '/audio/i-think-they-call-this-love-cover.mp3',
  },

  // 3. VUI TƯƠI, HIỆN ĐẠI & TRUYỀN THỐNG
  {
    key: 'cuoi-thoi-masew',
    title: 'Cưới Thôi',
    artist: 'Masew x Masiu',
    mood: 'Trẻ trung, hiện đại, bắt tai',
    category: 'joyful',
    url: '/audio/cuoi-thoi-masew.mp3',
  },
  {
    key: 'xung-doi-cuoi-thoi',
    title: 'Xứng Đôi Cưới Thôi',
    artist: 'Lê Thiện Hiếu',
    mood: 'Tươi vui, hân hoan rước nàng về dinh',
    category: 'joyful',
    url: '/audio/xung-doi-cuoi-thoi.mp3',
  },
  {
    key: 'ngay-xuan-vui-cuoi',
    title: 'Ngày Xuân Vui Cưới',
    artist: 'Dân ca Nam Bộ',
    mood: 'Tưng bừng ngày vui truyền thống',
    category: 'joyful',
    url: '/audio/ngay-xuan-vui-cuoi.mp3',
  },

  // 4. HÒA TẤU LỄ ĐƯỜNG
  {
    key: 'le-duong',
    title: 'Giai Điệu Lễ Đường (Instrumental)',
    artist: 'Hòa tấu giao hưởng',
    mood: 'Trang trọng, thiêng liêng bước vào lễ đường',
    category: 'classical',
    url: '/audio/le-duong.mp3',
  },
];

const SAMPLE_STUDIO_PHOTOS = [
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/5731de59-c0f3-4fa7-9860-e5e47b829ce3/0660702c-af3c-42e6-8978-b23bf1e51c39.jpg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/0189eb35-5cf1-4525-a8d0-867f70e0bf67/b51f0c79-7294-4c57-a8f2-227681a33969.jpg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/a2f11727-8717-46db-ada4-ff29271ce53b/0b6a64d0-658b-4bb9-916b-9fa6a26c68bc.jpeg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/6c40c8a5-5ead-4723-abff-bcb98f19d403/b05ac3fe-06d9-49a0-81d1-0b9cef3d5959.jpeg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/7e275458-268a-4dad-b147-1af6ad9abb46/3704682f-7302-4bc3-a129-e54716e3dc29.webp',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/efd815e3-41ff-4eb3-b31b-c25b202bc08c/be6435a9-ec6c-4a04-837f-b37fefbfe30e.jpg',
];

function carryPublishedSnapshot(page: CineLovePageRecord, stored?: CineLovePageRecord | null): CineLovePageRecord {
  if (!stored?.publishedSettings || !stored.publishedDesignState || (stored.publishedRevision ?? 0) < (page.publishedRevision ?? 0)) return page;
  return { ...page, publishedRevision: stored.publishedRevision, publishedSettings: stored.publishedSettings, publishedDesignState: stored.publishedDesignState, publishedSourceTemplateId: stored.publishedSourceTemplateId, publishedTemplateCode: stored.publishedTemplateCode };
}

export function CineLoveEditorPage() {
  const { templateId, pageId } = useParams<{ templateId?: string; pageId?: string }>();
  const navigate = useNavigate();

  const [page, setPage] = useState<CineLovePageRecord | null>(null);
  const [nodes, setNodes] = useState<CineLoveNodeMeta[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftToolTab>('quick');
  const [rightTab, setRightTab] = useState<RightInspectorTab>('node');
  const [layerFilter, setLayerFilter] = useState<'all' | 'text' | 'photo'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('warm');
  const [showAdvancedCoords, setShowAdvancedCoords] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(0.92);
  const [autoFit, setAutoFit] = useState(true);
  const [activePanel, setActivePanel] = useState<'library' | 'inspector' | null>(null);
  const { compact, rootRef, toolbarRef, viewportRef, size: workspaceSize } = useEditorViewport(page?.pageId);
  const canvasScale = autoFit ? Math.min(zoom, Math.max(.2, (workspaceSize.width - 8) / 500)) : zoom;
  const canvasHeight = Math.max(360, (workspaceSize.height - 4) / canvasScale);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [backups, setBackups] = useState<CineLoveLocalBackupEntry[]>([]);
  const [historyStack, setHistoryStack] = useState<Record<string, CineLoveNodeOverride>[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals & Alerts
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [previewSessionId, setPreviewSessionId] = useState<number>(1);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [isAdvancedMode, setIsAdvancedMode] = useState<boolean>(false);
  const [isAnimationPlaying, setIsAnimationPlaying] = useState<boolean>(true);
  const [hoveredSlotNodeId, setHoveredSlotNodeId] = useState<string | null>(null);

  // Live Motion Demo & Audio trên Canvas chính
  const [isCanvasMotionDemoPlaying, setIsCanvasMotionDemoPlaying] = useState<boolean>(false);
  const [canvasMotionDemoProgress, setCanvasMotionDemoProgress] = useState<number>(0);
  const [canvasMotionDemoSpeed, setCanvasMotionDemoSpeed] = useState<number>(1);
  const [isCanvasAudioPlaying, setIsCanvasAudioPlaying] = useState<boolean>(false);
  const [isCanvasAudioMuted, setIsCanvasAudioMuted] = useState<boolean>(false);

  // Video Demo trong Modal Xem trước (Preview Modal)
  const [isPreviewMotionDemoPlaying, setIsPreviewMotionDemoPlaying] = useState<boolean>(true);
  const [previewMotionProgress, setPreviewMotionProgress] = useState<number>(0);
  const [previewMotionSpeed, setPreviewMotionSpeed] = useState<number>(1);
  const [isPreviewMuted, setIsPreviewMuted] = useState<boolean>(false);
  const [showPublishModal, setShowPublishModal] = useState<boolean>(false);
  const [pendingSwitchTemplate, setPendingSwitchTemplate] = useState<WeddingTemplate | null>(null);
  const [keepTextOnSwitch, setKeepTextOnSwitch] = useState<boolean>(true);
  const [multiTabConflict, setMultiTabConflict] = useState<boolean>(false);
  const [slugChangeWarning, setSlugChangeWarning] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(true);
  const [isEditorCanvasReady, setIsEditorCanvasReady] = useState<boolean>(false);
  const [previewingAudioKey, setPreviewingAudioKey] = useState<string | null>(null);
  const [audioCategoryFilter, setAudioCategoryFilter] = useState<
    'all' | 'vietnam' | 'intl' | 'joyful' | 'classical'
  >('all');

  const filteredAudioTracks = useMemo(() => {
    if (audioCategoryFilter === 'all') return AUDIO_TRACKS;
    return AUDIO_TRACKS.filter((t) => t.category === audioCategoryFilter);
  }, [audioCategoryFilter]);
  const [inlineEditBox, setInlineEditBox] = useState<{
    nodeId: string;
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const inlineInputRef = useRef<HTMLTextAreaElement | null>(null);
  const pageRef = useRef<CineLovePageRecord | null>(null);
  const nodesRef = useRef<CineLoveNodeMeta[]>([]);
  const unbindCanvasEventsRef = useRef<(() => void) | null>(null);
  const canvasTimersRef = useRef<number[]>([]);
  const backupDebounceRef = useRef<number | null>(null);
  const lastUndoPushTimeRef = useRef<number>(0);
  const [tabId] = useState(() => `tab_${Math.random().toString(36).substring(2, 8)}`);
  const tabInstanceId = useRef<string>(tabId);
  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleTogglePreviewAudio = useCallback(
    (track: AudioTrackItem) => {
      if (previewingAudioKey === track.key) {
        audioPlayerRef.current?.pause();
        setPreviewingAudioKey(null);
      } else {
        if (!audioPlayerRef.current) {
          audioPlayerRef.current = new Audio();
          audioPlayerRef.current.onended = () => setPreviewingAudioKey(null);
        }
        audioPlayerRef.current.src = track.url;
        audioPlayerRef.current.currentTime = 0;
        audioPlayerRef.current
          .play()
          .then(() => {
            setPreviewingAudioKey(track.key);
          })
          .catch(() => {
            triggerToast('Không thể phát thử âm thanh này');
            setPreviewingAudioKey(null);
          });
      }
    },
    [previewingAudioKey, triggerToast]
  );

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Dọn dẹp toàn bộ sự kiện DOM iframe & bộ đếm hẹn giờ khi rời trang (Chống rò rỉ bộ nhớ - Memory Leak Fix)
  useEffect(() => {
    return () => {
      unbindCanvasEventsRef.current?.();
      unbindCanvasEventsRef.current = null;
      canvasTimersRef.current.forEach((id) => window.clearTimeout(id));
      canvasTimersRef.current = [];
      if (backupDebounceRef.current) {
        window.clearTimeout(backupDebounceRef.current);
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
    };
  }, []);

  // 1. Khởi tạo hoặc nạp dữ liệu Page theo Route (/editor-template/:templateId hoặc /editor/:pageId)
  useEffect(() => {
    if (templateId) {
      const draft = createOrGetDraftFromTemplate(templateId);
      setPage(draft);
      setBackups(getLocalBackupsForPage(draft.pageId));
      navigate(`/editor/${draft.pageId}`, { replace: true });
      return;
    }

    if (pageId) {
      const existing = getCineLovePageById(pageId);
      if (existing) {
        setPage(existing);
        setBackups(getLocalBackupsForPage(existing.pageId));
      } else {
        const fallback = createOrGetDraftFromTemplate(pageId);
        setPage(fallback);
        setBackups(getLocalBackupsForPage(fallback.pageId));
      }
    }
  }, [templateId, pageId, navigate]);

  // 2. Phát hiện xung đột đa tab (Multi-tab conflict warning - Khắc phục rủi ro P2)
  useEffect(() => {
    if (!page?.pageId) return;
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('cinelove_editor_sync');
      broadcastRef.current = channel;
      channel.onmessage = (event) => {
        const msg = event.data;
        if (
          msg &&
          msg.pageId === page.pageId &&
          msg.senderTabId !== tabInstanceId.current &&
          msg.revision > (pageRef.current?.localRevision ?? 0)
        ) {
          setMultiTabConflict(true);
        }
      };
    } catch {}

    return () => {
      channel?.close();
      broadcastRef.current = null;
    };
  }, [page?.pageId]);

  const notifyOtherTabs = useCallback((updatedPage: CineLovePageRecord) => {
    try {
      broadcastRef.current?.postMessage({
        pageId: updatedPage.pageId,
        revision: updatedPage.localRevision,
        senderTabId: tabInstanceId.current,
      });
    } catch {}
  }, []);

  // Cờ kiểm tra có thay đổi chưa đồng bộ lên máy chủ hay không (Dựa trên so sánh revision chuẩn P0)
  const hasUnsavedChanges = useMemo(() => {
    if (!page) return false;
    return !page.backendId || page.localRevision > page.syncedRevision;
  }, [page]);

  // Trạng thái Badge Lưu rõ ràng, tách biệt Lưu máy chủ vs Sao lưu cục bộ vs Preview chưa lưu (Khắc phục lỗi P0)
  const saveBadgeState = useMemo<CineLoveSaveBadgeState>(() => {
    if (isSaving) return 'SAVING';
    if (saveError) return 'SAVE_ERROR';
    if (hasUnsavedChanges) {
      return page && getCineLovePageById(page.pageId)?.localRevision === page.localRevision ? 'SAVED_LOCAL_ONLY' : 'UNSAVED_CHANGES';
    }
    return 'SYNCED_SERVER';
  }, [isSaving, saveError, hasUnsavedChanges, page]);

  // Cảnh báo rời trang khi còn thay đổi chưa đồng bộ
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Hàm lên lịch ghi sao lưu cục bộ có chống dội (Debounce 1.5s) để kéo thanh trượt / gõ phím nhanh không ghi đè mất cả 3 mốc backup
  const scheduleLocalBackup = useCallback((targetPage: CineLovePageRecord) => {
    if (backupDebounceRef.current) {
      window.clearTimeout(backupDebounceRef.current);
    }
    backupDebounceRef.current = window.setTimeout(() => {
      const backup = writeLocalBackup(targetPage, 'autosave');
      if (backup) setBackups(getLocalBackupsForPage(targetPage.pageId));
      else setSaveError('Thiết bị chưa tạo được bản sao lưu. Hãy kiểm tra dung lượng lưu trữ.');
      backupDebounceRef.current = null;
    }, 1500);
  }, []);

  // 3. Hàm cập nhật Override của 1 Node trên Canvas
  const updateNodeOverride = useCallback(
    (nodeId: string, patch: Partial<CineLoveNodeOverride>, pushUndo = true) => {
      setPage((prev) => {
        if (!prev) return prev;
        const nowMs = Date.now();
        if (pushUndo && nowMs - lastUndoPushTimeRef.current > 700) {
          lastUndoPushTimeRef.current = nowMs;
          setHistoryStack((h) => [...h.slice(-19), prev.designState]);
        }
        const meta = nodesRef.current.find((n) => n.nodeId === nodeId);
        const currentOverride: CineLoveNodeOverride = prev.designState[nodeId] || {
          nodeId,
          type: meta?.type || 'text',
        };
        const nextOverride: CineLoveNodeOverride = {
          ...currentOverride,
          ...patch,
        };
        const nextDesignState = {
          ...prev.designState,
          [nodeId]: nextOverride,
        };
        const nextPage: CineLovePageRecord = {
          ...prev,
          localRevision: prev.localRevision + 1,
          designState: nextDesignState,
          updatedAt: new Date().toISOString(),
          lastBackupAt: new Date().toISOString(),
        };

        upsertCineLovePage(nextPage);
        scheduleLocalBackup(nextPage);
        notifyOtherTabs(nextPage);

        const doc = iframeRef.current?.contentDocument;
        if (doc) {
          applyDesignStateToCanvas(
            doc,
            nextDesignState,
            nextPage.settings,
            true,
            nodesRef.current
          );
        }

        return nextPage;
      });
    },
    [notifyOtherTabs, scheduleLocalBackup]
  );

  // 4. Hàm cập nhật Page Settings
  const updatePageSettings = useCallback(
    (patch: Partial<CineLovePageSettings>) => {
      setPage((prev) => {
        if (!prev) return prev;
        if (
          patch.customSlug !== undefined &&
          patch.customSlug !== prev.settings.customSlug &&
          prev.settings.status === 'published'
        ) {
          setSlugChangeWarning(true);
        }
        const nextSettings: CineLovePageSettings = {
          ...prev.settings,
          ...patch,
        };
        const nextPage: CineLovePageRecord = {
          ...prev,
          localRevision: prev.localRevision + 1,
          settings: nextSettings,
          updatedAt: new Date().toISOString(),
          lastBackupAt: new Date().toISOString(),
        };
        upsertCineLovePage(nextPage);
        scheduleLocalBackup(nextPage);
        notifyOtherTabs(nextPage);

        const doc = iframeRef.current?.contentDocument;
        if (doc) {
          injectCineLoveEditorStyles(
            doc,
            true,
            {
              isAnimationPaused: !isAnimationPlaying,
              animationPreset: nextSettings.animationPreset,
              reduceMotionOnLowEnd: nextSettings.reduceMotionOnLowEnd,
            },
            nextPage.designState
          );
          applyDesignStateToCanvas(
            doc,
            nextPage.designState,
            nextSettings,
            true,
            nodesRef.current
          );
        }

        return nextPage;
      });
    },
    [isAnimationPlaying, notifyOtherTabs, scheduleLocalBackup]
  );

  // 4B. Hàm cập nhật Dữ liệu chung (Single Source of Truth) & chạy Binding Engine đồng bộ toàn thiệp
  const updateSharedData = useCallback(
    (
      patch: Partial<CineLoveSharedData>,
      fieldsToSync?: CineLoveFieldBinding[],
      toastHint?: string
    ) => {
      setPage((prev) => {
        if (!prev) return prev;
        const currentShared = prev.settings.sharedData || createDefaultSharedData();
        const nextShared: CineLoveSharedData = {
          ...currentShared,
          ...patch,
        };

        // Nếu đổi ngày cưới chính, đồng bộ luôn ngày trong danh sách sự kiện Lễ/Tiệc
        if (patch.weddingDate && nextShared.events?.length) {
          nextShared.events = nextShared.events.map((ev) => ({
            ...ev,
            date: patch.weddingDate || ev.date,
          }));
        }
        if (patch.ceremonyTime && nextShared.events?.length) {
          nextShared.events = nextShared.events.map((ev) =>
            ev.id === 'ceremony' ? { ...ev, time: patch.ceremonyTime || ev.time } : ev
          );
        }
        if (patch.receptionTime && nextShared.events?.length) {
          nextShared.events = nextShared.events.map((ev) =>
            ev.id === 'reception' ? { ...ev, time: patch.receptionTime || ev.time } : ev
          );
        }
        if ((patch.venueName || patch.venueAddress) && nextShared.events?.length) {
          nextShared.events = nextShared.events.map((ev) =>
            ev.id === 'reception'
              ? {
                  ...ev,
                  venue: nextShared.venueName,
                  address: nextShared.venueAddress,
                }
              : ev
          );
        }

        const nextDesignState = synchronizeSharedDataToOverrides(
          nodesRef.current,
          prev.designState,
          nextShared,
          fieldsToSync
        );

        const nextSettings: CineLovePageSettings = {
          ...prev.settings,
          sharedData: nextShared,
          venueAddress: `${nextShared.venueName}, ${nextShared.venueAddress}`.replace(
            /^,\s*|,\s*$/g,
            ''
          ),
          mapUrl: nextShared.mapUrl || prev.settings.mapUrl,
        };

        const nextPage: CineLovePageRecord = {
          ...prev,
          localRevision: prev.localRevision + 1,
          designState: nextDesignState,
          settings: nextSettings,
          updatedAt: new Date().toISOString(),
          lastBackupAt: new Date().toISOString(),
        };

        upsertCineLovePage(nextPage);
        scheduleLocalBackup(nextPage);
        notifyOtherTabs(nextPage);

        const doc = iframeRef.current?.contentDocument;
        if (doc) {
          applyDesignStateToCanvas(
            doc,
            nextDesignState,
            nextSettings,
            true,
            nodesRef.current
          );
        }

        if (toastHint) {
          triggerToast(toastHint);
        }
        return nextPage;
      });
    },
    [notifyOtherTabs, scheduleLocalBackup, triggerToast]
  );

  // 5. Thực thi đồng bộ lên máy chủ với khóa `snapshotRevision` chuẩn P0
  const handleManualOrAutoSave = useCallback(
    async (showNotification = false) => {
      const snapshot = pageRef.current;
      if (!snapshot) return;
      setIsSaving(true);
      setSaveError(null);

      try {
        const result = await syncPageToServer(snapshot);
        setPage((latest) => {
          if (!latest || latest.pageId !== snapshot.pageId) return latest;
          const updated: CineLovePageRecord = carryPublishedSnapshot({
            ...latest,
            backendId: result.backendId || latest.backendId,
            syncedRevision: result.savedToBackend ? Math.max(latest.syncedRevision, result.syncedRevision) : latest.syncedRevision,
            lastSavedAt: result.savedLocally || result.savedToBackend ? result.savedAt : latest.lastSavedAt,
          }, getCineLovePageById(snapshot.pageId));
          const persisted = upsertCineLovePage(updated);
          if (persisted.localPersistenceError) setSaveError(persisted.localPersistenceError);
          setBackups(getLocalBackupsForPage(updated.pageId));
          return updated;
        });
        if (!result.savedLocally) {
          setSaveError(result.savedToBackend ? 'Máy chủ đã nhận bản lưu, nhưng thiết bị chưa lưu được nháp cục bộ.' : result.errorMessage || 'Chưa lưu được thiệp. Nội dung hiện tại vẫn đang mở trong trình chỉnh sửa.');
        } else if (result.failureReason && !['offline', 'unauthorized'].includes(result.failureReason)) {
          setSaveError(result.errorMessage || 'Đã lưu trên thiết bị; máy chủ chưa nhận được bản đồng bộ.');
        }
        if (showNotification) {
          triggerToast(result.savedToBackend && result.syncedRevision >= snapshot.localRevision ? 'Đã lưu và đồng bộ bản chỉnh sửa.' : result.savedLocally ? 'Đã lưu nháp trên thiết bị. Bản chỉnh sửa chưa được đồng bộ máy chủ.' : 'Chưa lưu được thiệp. Hãy kiểm tra thông báo lưu.');
        }
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : 'Chưa xác nhận được bản lưu. Nội dung hiện tại vẫn đang mở.');
      } finally {
        setIsSaving(false);
      }
    },
    [triggerToast]
  );

  // 6. Chu kỳ Autosave 30 giây tự động
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = pageRef.current;
      if (current && current.localRevision > current.syncedRevision) {
        handleManualOrAutoSave(false);
      }
    }, AUTOSAVE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [handleManualOrAutoSave]);

  // 7. Khi Iframe mẫu CineLove tải xong -> Dọn dẹp listener cũ, bơm CSS, quét danh sách Node, gắn sự kiện mới
  const handleCanvasLoad = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    const current = pageRef.current;
    if (!doc || !current) return;

    // Hủy sự kiện và timer của lần tải trước (nếu có) để tránh nhân đôi listener
    unbindCanvasEventsRef.current?.();
    canvasTimersRef.current.forEach((id) => window.clearTimeout(id));
    canvasTimersRef.current = [];

    const setupCanvas = () => {
      const latestPage = pageRef.current;
      if (!latestPage) return;
      injectCineLoveEditorStyles(
        doc,
        true,
        {
          isAnimationPaused: !isAnimationPlaying,
          animationPreset: latestPage.settings.animationPreset,
          reduceMotionOnLowEnd: latestPage.settings.reduceMotionOnLowEnd,
        },
        latestPage.designState
      );
      toggleCineLoveEnvelope(doc, isEnvelopeOpen);
      const scanned = scanCineLoveNodes(doc);
      setNodes(scanned);
      nodesRef.current = scanned;

      // Nếu thiệp vừa khởi tạo (chưa chỉnh sửa gì), tự động rút trích dữ liệu mẫu ban đầu vào sharedData
      if (
        latestPage.localRevision <= 1 &&
        Object.keys(latestPage.designState || {}).length === 0
      ) {
        const initialShared = extractInitialSharedDataFromNodes(
          scanned,
          latestPage.settings.sharedData || createDefaultSharedData()
        );
        if (
          initialShared.groomName !== latestPage.settings.sharedData?.groomName ||
          initialShared.brideName !== latestPage.settings.sharedData?.brideName ||
          initialShared.weddingDate !== latestPage.settings.sharedData?.weddingDate
        ) {
          setPage((p) =>
            p
              ? {
                  ...p,
                  settings: {
                    ...p.settings,
                    sharedData: initialShared,
                  },
                }
              : p
          );
        }
      }

      applyDesignStateToCanvas(
        doc,
        latestPage.designState,
        latestPage.settings,
        true,
        scanned,
        () => {
          setIsEnvelopeOpen(true);
          triggerToast('✉️ Đã mở phong bì — Bạn có thể chạm vào bất kỳ chữ/ảnh nào để sửa');
        }
      );
      setIsEditorCanvasReady(true);

      setSelectedNodeId((prevSelected) => {
        const nextSelected =
          prevSelected && scanned.some((n) => n.nodeId === prevSelected) ? prevSelected : null;
        highlightSelectedNodeOnCanvas(doc, nextSelected);
        return nextSelected;
      });
    };

    setupCanvas();
    const timer1 = window.setTimeout(setupCanvas, 450);
    const timer2 = window.setTimeout(setupCanvas, 1200);
    canvasTimersRef.current = [timer1, timer2];

    unbindCanvasEventsRef.current = bindCineLoveEditorEvents(doc, {
      onSelectNode: (nodeId) => {
        setSelectedNodeId(nodeId);
        setRightTab('node');
        highlightSelectedNodeOnCanvas(doc, nodeId);
      },
      onInlineTextChange: (nodeId, newText) => {
        updateNodeOverride(nodeId, { text: newText }, true);
      },
      onDoubleClickTextNode: (nodeId, anchorRect) => {
        setSelectedNodeId(nodeId);
        setRightTab('node');
        setInlineEditBox({
          nodeId,
          top: anchorRect.top,
          left: anchorRect.left,
          width: anchorRect.width,
          height: anchorRect.height,
        });
        window.setTimeout(() => {
          inlineInputRef.current?.focus();
          inlineInputRef.current?.select();
        }, 30);
      },
      onCalendarDayClick: (nodeId, clickedDay) => {
        const latestPage = pageRef.current;
        const shared = latestPage?.settings.sharedData || createDefaultSharedData();
        const calMeta = nodesRef.current.find((n) => n.nodeId === nodeId);
        const curOv = latestPage?.designState[nodeId];
        const m = curOv?.calendarMonth ?? calMeta?.defaultCalendarMonth ?? 5;
        const y = curOv?.calendarYear ?? calMeta?.defaultCalendarYear ?? 2026;
        const nextDateIso = `${y}-${String(m).padStart(2, '0')}-${String(clickedDay).padStart(
          2,
          '0'
        )}`;

        if (shared.syncDateEverywhere !== false) {
          const derived = deriveWeddingDateFields(nextDateIso, shared.ceremonyTime);
          updateSharedData(
            { weddingDate: nextDateIso },
            ['weddingDate', 'dayOfWeek', 'calendar'],
            `Đã đồng bộ ngày cưới ${derived.slashFormat} (${derived.dayOfWeekVi}) trên toàn thiệp!`
          );
        } else {
          updateNodeOverride(nodeId, {
            type: 'calendar',
            calendarDays: [clickedDay],
          });
          triggerToast(`Đã đánh dấu trái tim ngày cưới vào ngày ${clickedDay}`);
        }
      },
      onQrGiftBoxClick: () => {
        setLeftTab('qrgift');
        setRightTab('node');
        const latestPage = pageRef.current;
        if (latestPage) {
          openCineLoveGiftQrModal(doc, latestPage.settings);
        }
        triggerToast('Đã mở Hộp quà mừng cưới (Mã QR Cô Dâu & Chú Rể)');
      },
      onEnvelopeOpen: () => {
        setIsEnvelopeOpen(true);
        triggerToast('✉️ Đã mở phong bì — Bạn có thể chạm vào bất kỳ chữ/ảnh nào để sửa');
      },
    });
  }, [isAnimationPlaying, isEnvelopeOpen, triggerToast, updateNodeOverride, updateSharedData]);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc && pageRef.current) {
      injectCineLoveEditorStyles(
        doc,
        true,
        {
          isAnimationPaused: !isAnimationPlaying,
          animationPreset: pageRef.current.settings.animationPreset,
          reduceMotionOnLowEnd: pageRef.current.settings.reduceMotionOnLowEnd,
        },
        pageRef.current.designState
      );
    }
  }, [isAnimationPlaying]);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      highlightSelectedNodeOnCanvas(doc, selectedNodeId);
    }
  }, [selectedNodeId]);

  const handleSelectAndFocusNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
    setRightTab('node');
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      highlightSelectedNodeOnCanvas(doc, nodeId);
      scrollCanvasToNode(doc, nodeId);
    }
  }, []);

  const handleToggleEnvelope = () => {
    const nextOpen = !isEnvelopeOpen;
    setIsEnvelopeOpen(nextOpen);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      if (nextOpen) {
        triggerOpenEnvelope(doc);
      } else {
        toggleCineLoveEnvelope(doc, false);
      }
    }
    triggerToast(
      nextOpen
        ? 'Đã mở phong bì — Bạn có thể chạm vào bất kỳ chữ/ảnh nào để sửa'
        : 'Đã đóng phong bì — Bạn có thể chỉnh sửa mặt ngoài phong bì'
    );
  };

  // Bật / Tắt Video Demo trực tiếp trên Canvas của Editor
  const handleToggleCanvasMotionDemo = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    if (isCanvasMotionDemoPlaying) {
      stopMotionDemo(doc);
      setIsCanvasMotionDemoPlaying(false);
      setIsCanvasAudioPlaying(false);
      triggerToast('⏸️ Đã tạm dừng Video Demo');
    } else {
      setIsCanvasMotionDemoPlaying(true);
      setIsCanvasAudioPlaying(true);
      if (!isEnvelopeOpen) {
        setIsEnvelopeOpen(true);
        triggerOpenEnvelope(doc);
      }
      startMotionDemo(doc, {
        speed: canvasMotionDemoSpeed * 42,
        playAudio: !isCanvasAudioMuted,
        onProgress: (pct) => setCanvasMotionDemoProgress(pct),
        onStop: () => {
          setIsCanvasMotionDemoPlaying(false);
          setIsCanvasAudioPlaying(false);
        },
      });
      triggerToast('🎬 Đang chạy Video Demo chuyển động & âm nhạc trên Canvas');
    }
  }, [canvasMotionDemoSpeed, isCanvasAudioMuted, isCanvasMotionDemoPlaying, isEnvelopeOpen, triggerToast]);

  // Phát lại Video Demo từ đầu trên Canvas
  const handleReplayCanvasMotionDemo = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    stopMotionDemo(doc);
    restoreEnvelope(doc);
    setIsEnvelopeOpen(false);
    setCanvasMotionDemoProgress(0);
    setIsCanvasMotionDemoPlaying(true);
    setIsCanvasAudioPlaying(true);
    triggerToast('🔄 Đang phát lại Video Demo từ đầu...');
    window.setTimeout(() => {
      setIsEnvelopeOpen(true);
      triggerOpenEnvelope(doc);
      startMotionDemo(doc, {
        speed: canvasMotionDemoSpeed * 42,
        playAudio: !isCanvasAudioMuted,
        onProgress: (pct) => setCanvasMotionDemoProgress(pct),
        onStop: () => {
          setIsCanvasMotionDemoPlaying(false);
          setIsCanvasAudioPlaying(false);
        },
      });
    }, 400);
  }, [canvasMotionDemoSpeed, isCanvasAudioMuted, triggerToast]);

  // Đổi tốc độ demo trên canvas
  const handleChangeCanvasMotionSpeed = useCallback((spd: number) => {
    setCanvasMotionDemoSpeed(spd);
    setMotionDemoSpeedGlobal(spd * 42);
  }, []);

  // Bật/Tắt âm thanh demo trên canvas
  const handleToggleCanvasMute = useCallback(() => {
    const nextMuted = !isCanvasAudioMuted;
    setIsCanvasAudioMuted(nextMuted);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      setTemplateAudioMuted(doc, nextMuted);
    }
    triggerToast(nextMuted ? '🔇 Đã tắt tiếng' : '🔊 Đã bật tiếng');
  }, [isCanvasAudioMuted, triggerToast]);

  // Bật/Tắt nghe thử nhạc thiệp trên canvas
  const handleToggleCanvasAudio = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const audio = doc.querySelector<HTMLAudioElement>('audio');
    if (!audio) {
      triggerToast('Thiệp chưa gắn bài hát');
      return;
    }
    if (audio.paused) {
      audio.muted = false;
      audio.play().then(() => {
        setIsCanvasAudioPlaying(true);
        triggerToast('🎵 Đang phát nhạc nền thiệp');
      }).catch(() => {
        triggerToast('Bấm vào trang để trình duyệt cho phép phát nhạc');
      });
    } else {
      audio.pause();
      setIsCanvasAudioPlaying(false);
      triggerToast('🔇 Đã tạm dừng nhạc thiệp');
    }
  }, [triggerToast]);

  // Đổi nhanh hiệu ứng hạt rơi (Cánh hoa đào -> Tim hồng -> Ánh sao -> Tắt)
  const handleCycleAtmosphericEffect = useCallback(() => {
    const current = page?.settings.snowflakeEffect || 'none';
    const sequence: ('none' | 'petals' | 'hearts' | 'sparkles')[] = [
      'none',
      'petals',
      'hearts',
      'sparkles',
    ];
    const nextIdx = (sequence.indexOf(current) + 1) % sequence.length;
    const next = sequence[nextIdx];
    updatePageSettings({ snowflakeEffect: next });
    const labels: Record<string, string> = {
      none: 'Đã tắt hiệu ứng hạt rơi',
      petals: '🌸 Đã bật hiệu ứng Cánh hoa đào rơi',
      hearts: '💕 Đã bật hiệu ứng Trái tim hồng rơi',
      sparkles: '✨ Đã bật hiệu ứng Ánh sao lấp lánh',
    };
    triggerToast(labels[next]);
  }, [page?.settings.snowflakeEffect, triggerToast, updatePageSettings]);

  // Handlers cho Preview Modal (Xem trước có Video Demo)
  const handleTogglePreviewMotionDemo = useCallback(() => {
    const doc = previewIframeRef.current?.contentDocument;
    if (!doc) return;
    if (isPreviewMotionDemoPlaying) {
      stopMotionDemo(doc);
      setIsPreviewMotionDemoPlaying(false);
      triggerToast('⏸️ Đã tạm dừng Video Demo');
    } else {
      setIsPreviewMotionDemoPlaying(true);
      startMotionDemo(doc, {
        speed: previewMotionSpeed * 34,
        playAudio: !isPreviewMuted,
        onProgress: (pct) => setPreviewMotionProgress(pct),
        onStop: () => setIsPreviewMotionDemoPlaying(false),
      });
      triggerToast('▶️ Đang tiếp tục Video Demo');
    }
  }, [isPreviewMotionDemoPlaying, isPreviewMuted, previewMotionSpeed, triggerToast]);

  const handleReplayPreviewMotionDemo = useCallback(() => {
    const doc = previewIframeRef.current?.contentDocument;
    if (!doc) return;
    stopMotionDemo(doc);
    restoreEnvelope(doc);
    setPreviewMotionProgress(0);
    setIsPreviewMotionDemoPlaying(true);
    triggerToast('🔄 Đang phát lại Video Demo từ đầu...');
    window.setTimeout(() => {
      triggerOpenEnvelope(doc);
      startMotionDemo(doc, {
        speed: previewMotionSpeed * 34,
        delayAfterOpenMs: 250,
        playAudio: !isPreviewMuted,
        onProgress: (pct) => setPreviewMotionProgress(pct),
        onStop: () => setIsPreviewMotionDemoPlaying(false),
      });
    }, 400);
  }, [isPreviewMuted, previewMotionSpeed, triggerToast]);

  const handleChangePreviewSpeed = useCallback((spd: number) => {
    setPreviewMotionSpeed(spd);
    setMotionDemoSpeedGlobal(spd * 42);
  }, []);

  const handleTogglePreviewMute = useCallback(() => {
    const nextMuted = !isPreviewMuted;
    setIsPreviewMuted(nextMuted);
    const doc = previewIframeRef.current?.contentDocument;
    if (doc) {
      setTemplateAudioMuted(doc, nextMuted);
    }
  }, [isPreviewMuted]);

  const handleUndo = () => {
    if (historyStack.length === 0 || !page) return;
    const previousState = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    const nextPage: CineLovePageRecord = {
      ...page,
      localRevision: page.localRevision + 1,
      designState: previousState,
      updatedAt: new Date().toISOString(),
    };
    setPage(nextPage);
    upsertCineLovePage(nextPage);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      applyDesignStateToCanvas(doc, previousState, nextPage.settings, true, nodesRef.current);
    }
    triggerToast('Đã hoàn tác thao tác vừa rồi');
  };

  const handleResetNode = (nodeId: string) => {
    if (!page) return;
    setHistoryStack((h) => [...h.slice(-19), page.designState]);
    const nextDesign = { ...page.designState };
    delete nextDesign[nodeId];
    const nextPage: CineLovePageRecord = {
      ...page,
      localRevision: page.localRevision + 1,
      designState: nextDesign,
      updatedAt: new Date().toISOString(),
    };
    setPage(nextPage);
    upsertCineLovePage(nextPage);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      applyDesignStateToCanvas(doc, nextDesign, nextPage.settings, true, nodesRef.current);
    }
    triggerToast('Đã khôi phục mục này về mặc định của mẫu');
  };

  const handleRestoreBackup = (entry: CineLoveLocalBackupEntry) => {
    if (!page) return;
    const restored: CineLovePageRecord = {
      ...page,
      localRevision: page.localRevision + 1,
      designState: JSON.parse(JSON.stringify(entry.designState)),
      settings: JSON.parse(JSON.stringify(entry.settings)),
      updatedAt: new Date().toISOString(),
    };
    setPage(restored);
    upsertCineLovePage(restored);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      applyDesignStateToCanvas(doc, restored.designState, restored.settings, true);
    }
    triggerToast(`Đã khôi phục phiên bản Revision #${entry.revision}`);
  };

  const handleConfirmSwitchTemplate = () => {
    if (!page || !pendingSwitchTemplate) return;
    try {
    const updated = switchCineLovePageTemplate(page, pendingSwitchTemplate, keepTextOnSwitch);
    setPage(updated);
    setBackups(getLocalBackupsForPage(updated.pageId));
    setPendingSwitchTemplate(null);
    setSelectedNodeId(null);
    triggerToast(`Đã sao lưu bản cũ và chuyển sang mẫu "${pendingSwitchTemplate.name}"`);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Chưa sao lưu được nên chưa đổi mẫu.');
      triggerToast('Chưa đổi mẫu. Thiệp hiện tại được giữ nguyên.');
    }
  };

  const handlePublish = async () => {
    if (!page) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const published = await publishCineLovePage(page);
      setPage(latest => {
        if (!latest || latest.pageId !== published.pageId) return latest;
        const draft = latest.localRevision > published.localRevision ? latest : published;
        return carryPublishedSnapshot({ ...draft, backendId: published.backendId, syncedRevision: Math.max(draft.syncedRevision, published.syncedRevision), settings: { ...draft.settings, status: 'published' } }, published);
      });
      setShowPublishModal(true);
      if (published.localPersistenceError) setSaveError(published.localPersistenceError);
      triggerToast('Đã xuất bản phiên bản thiệp vừa xác nhận.');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Máy chủ chưa xác nhận xuất bản.');
      triggerToast('Chưa xuất bản được. Bản nháp hiện tại được giữ nguyên.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoFileUpload = (nodeId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      triggerToast('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateNodeOverride(nodeId, { type: 'photo', imageUrl: reader.result });
        triggerToast('Đã thay ảnh cưới mới thành công!');
      }
    };
    reader.onerror = () => {
      triggerToast('Không thể đọc tệp ảnh, đã giữ nguyên ảnh cũ.');
    };
    reader.readAsDataURL(file);
  };

  const handleBankQrFileUpload = (accIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !page) return;
    if (!file.type.startsWith('image/')) {
      triggerToast('Vui lòng chọn tệp ảnh mã QR hợp lệ (JPG, PNG, WEBP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const list = [...page.settings.qrBankAccounts];
        list[accIdx] = { ...list[accIdx], qrImageUrl: reader.result };
        updatePageSettings({ qrBankAccounts: list });
        triggerToast('Đã tải lên ảnh mã QR thành công!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOpenGiftModalOnCanvas = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc && pageRef.current) {
      openCineLoveGiftQrModal(doc, pageRef.current.settings);
    }
  }, []);

  const selectedNodeMeta = useMemo(
    () => nodes.find((n) => n.nodeId === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const selectedOverride = useMemo<CineLoveNodeOverride | null>(() => {
    if (!page || !selectedNodeId) return null;
    return page.designState[selectedNodeId] || null;
  }, [page, selectedNodeId]);

  // Phân nhóm thông minh các phần tử theo bố cục câu chuyện từ trên xuống dưới (Khối 4 UX Architecture)
  const storyChapters = useMemo(() => {
    const editableNodes = nodes.filter(
      (n) =>
        n.type === 'text' ||
        n.type === 'photo' ||
        n.type === 'calendar' ||
        n.type === 'map' ||
        n.type === 'qrgift'
    );
    if (editableNodes.length === 0) return [];

    const maxTop = Math.max(...editableNodes.map((n) => n.top), 1000);
    const filterByKeyword = (list: CineLoveNodeMeta[]) => {
      if (!searchQuery.trim()) return list;
      const q = searchQuery.toLowerCase();
      return list.filter((n) => {
        const overrideText = page?.designState[n.nodeId]?.text || '';
        const textToMatch = `${overrideText} ${n.defaultText || ''} ${n.label}`.toLowerCase();
        return textToMatch.includes(q);
      });
    };

    const chapters = [
      {
        id: 'cover',
        title: '1. Mở đầu & Tên Cô Dâu Chú Rể',
        subtitle: 'Lời chào, tên cặp đôi & ngày trọng đại trên trang bìa',
        items: filterByKeyword(editableNodes.filter((n) => n.top <= maxTop * 0.22)),
      },
      {
        id: 'ceremony',
        title: '2. Thông tin Gia đình & Lễ Cưới',
        subtitle: 'Thời gian, địa điểm tổ chức & thông tin hai bên gia đình',
        items: filterByKeyword(
          editableNodes.filter((n) => n.top > maxTop * 0.22 && n.top <= maxTop * 0.5)
        ),
      },
      {
        id: 'story',
        title: '3. Chuyện tình yêu & Album ảnh cưới',
        subtitle: 'Khoảnh khắc kỷ niệm ngọt ngào của hai bạn',
        items: filterByKeyword(
          editableNodes.filter((n) => n.top > maxTop * 0.5 && n.top <= maxTop * 0.78)
        ),
      },
      {
        id: 'rsvp',
        title: '4. Lời cảm ơn & Hẹn gặp khách mời',
        subtitle: 'Lời nhắn cuối thiệp & xác nhận tham dự',
        items: filterByKeyword(editableNodes.filter((n) => n.top > maxTop * 0.78)),
      },
    ];

    return chapters.filter((c) => c.items.length > 0);
  }, [nodes, page?.designState, searchQuery]);

  const filteredNodes = useMemo(() => {
    let list = nodes;
    if (layerFilter !== 'all') {
      list = list.filter((n) => n.type === layerFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((n) => {
        const overrideText = page?.designState[n.nodeId]?.text || '';
        return `${overrideText} ${n.defaultText || ''} ${n.label}`.toLowerCase().includes(q);
      });
    }
    return list;
  }, [nodes, layerFilter, searchQuery, page?.designState]);

  const customizedCount = useMemo(
    () => Object.keys(page?.designState || {}).length,
    [page?.designState]
  );

  const collectionSource = WEDDING_TEMPLATES.find(template => template.id === page?.sourceTemplateId)?.source;
  const collectionTemplates = useMemo(
    () => WEDDING_TEMPLATES.filter(template => template.source === collectionSource),
    [collectionSource]
  );

  if (!page) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#fdf8f6] text-gray-800">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-3 border-[#e11d48] border-t-transparent" />
          <p className="mt-3 text-sm font-semibold text-gray-600">
            Đang mở phòng thiết kế thiệp cưới của bạn...
          </p>
        </div>
      </div>
    );
  }

  const publishedSlug = page.publishedSettings?.customSlug || page.settings.customSlug;
  const publicUrl = `${window.location.origin}/thiep/${publishedSlug}`;
  const qrShareUrl = generateQrSvgDataUrl(publicUrl);

  const viewportBgClass =
    studioTheme === 'dark'
      ? 'bg-[#18181b] text-zinc-200'
      : studioTheme === 'warm'
      ? 'bg-[#f8f1ef] text-gray-800'
      : 'bg-[#eef0f3] text-gray-800';

  const currentZoomScale = selectedOverride?.bgSize?.endsWith('%')
    ? parseInt(selectedOverride.bgSize, 10)
    : 100;

  return (
    <div ref={rootRef} className="cinelove-editor-workspace flex h-screen w-screen flex-col overflow-hidden bg-white text-gray-900" data-compact={compact}>
      {/* ===================================================================== */}
      {/* THÔNG BÁO VI TƯƠNG TÁC (DELIGHT TOAST - KHỐI 4 WHIMSY INJECTOR)       */}
      {/* ===================================================================== */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-gray-900/95 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Sparkles className="h-3.5 w-3.5 text-rose-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. THANH CÔNG CỤ TRÊN CÙNG (TOP STUDIO HEADER)                        */}
      {/* ===================================================================== */}
      <EditorToolbar toolbarRef={toolbarRef} title={page.settings.pageName} customizedCount={customizedCount}
        onTitleChange={value => updatePageSettings({ pageName: value })}
        compact={compact} activePanel={activePanel}
        onPanel={panel => setActivePanel(current => current === panel ? null : panel)}
        saving={isSaving} error={!!saveError} status={<>
          {saveBadgeState === 'SYNCED_SERVER' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Đã đồng bộ máy chủ (Rev #{page.syncedRevision})
            </span>
          )}
          {saveBadgeState === 'SAVED_LOCAL_ONLY' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
              <Cloud className="h-3.5 w-3.5 text-blue-600" />
              Đã lưu trên thiết bị · Chưa đồng bộ (Rev #{page.localRevision})
            </span>
          )}
          {saveBadgeState === 'UNSAVED_CHANGES' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-700">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              Đang chỉnh sửa (Rev #{page.localRevision})
            </span>
          )}
          {saveBadgeState === 'SAVING' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#e11d48]" />
              Đang lưu...
            </span>
          )}
          {saveBadgeState === 'SAVE_ERROR' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
              {saveError}
            </span>
          )}


        </>}
        onUndo={handleUndo} canUndo={historyStack.length > 0}
        theme={studioTheme} onTheme={setStudioTheme}
        onSave={() => { void handleManualOrAutoSave(true); }} onPublish={() => { void handlePublish(); }}
        onPreview={() => { setIsPreviewMotionDemoPlaying(false); setIsPreviewLoading(true); setPreviewSessionId(v => v + 1); setShowPreviewModal(true); }}
        onDemo={() => { setIsPreviewMotionDemoPlaying(true); setIsPreviewLoading(true); setPreviewSessionId(v => v + 1); setShowPreviewModal(true); }}
      />

      {/* Banner cảnh báo đa tab (P2 Multi-tab conflict warning) */}
      {multiTabConflict && (
        <div className="z-20 flex items-center justify-between bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Phát hiện thiệp này vừa được chỉnh sửa ở một tab trình duyệt khác. Vui lòng nạp lại bản mới nhất để tránh ghi đè dữ liệu!
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const fresh = getCineLovePageById(page.pageId);
                if (fresh) {
                  setPage(fresh);
                  const doc = iframeRef.current?.contentDocument;
                  if (doc) applyDesignStateToCanvas(doc, fresh.designState, fresh.settings, true);
                }
                setMultiTabConflict(false);
              }}
              className="rounded-lg bg-white px-2.5 py-1 text-amber-800 hover:bg-amber-50"
            >
              Tải bản mới nhất
            </button>
            <button
              type="button"
              onClick={() => setMultiTabConflict(false)}
              className="rounded-lg bg-amber-600 px-2 py-1 text-white hover:bg-amber-700"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. KHÔNG GIAN LÀM VIỆC 3 VÙNG THÂN THIỆN (KHỐI 4 REDESIGN)            */}
      {/* ===================================================================== */}
      <div className="editor-workspace-body flex min-h-0 flex-1 overflow-hidden">
        {/* ----------------------------------------------------------------- */}
        {/* VÙNG 1: THANH CÔNG CỤ BÊN TRÁI (5 MỤC CHÍNH + CHẾ ĐỘ NÂNG CAO)       */}
        {/* ----------------------------------------------------------------- */}
        <EditorPanel id="editor-library-panel" title="Nội dung thiệp" side="left" compact={compact} open={activePanel === 'library'} onDismiss={() => setActivePanel(null)} className="editor-library-panel flex h-full shrink-0 border-r border-gray-200 bg-white">
          <div className="editor-library-shell">
          {/* Cột Icon 5 mục mặc định: Thông tin · Ảnh · Lịch & sự kiện · Âm nhạc · Tiện ích */}
          <div className="editor-library-rail flex w-[76px] flex-col items-center justify-between border-r border-gray-100 bg-[#fcfafa] py-3 px-1.5" role="group" aria-label="Công cụ chỉnh thiệp">
            <div className="flex w-full flex-col items-center gap-1">
              {(
                [
                  { id: 'quick' as const, icon: Wand2, label: 'Thông tin', badge: 'Chính' },
                  { id: 'photos' as const, icon: ImageIcon, label: 'Ảnh', badge: '' },
                  {
                    id: 'calendar_events' as const,
                    icon: Calendar,
                    label: 'Lịch & sự kiện',
                    badge: 'Đồng bộ',
                  },
                  { id: 'audio' as const, icon: Music, label: 'Âm nhạc', badge: '' },
                  { id: 'qrgift' as const, icon: Gift, label: 'Tiện ích', badge: '' },
                  ...(isAdvancedMode
                    ? [
                        { id: 'layers' as const, icon: Layers, label: 'Các lớp', badge: 'Pro' },
                        { id: 'templates' as const, icon: LayoutGrid, label: 'Đổi mẫu', badge: '' },
                        { id: 'backups' as const, icon: History, label: 'Khôi phục', badge: '' },
                      ]
                    : []),
                ]
              ).map((item) => {
                const IconComp = item.icon;
                const active = leftTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={leftTab === item.id}
                    onClick={() => setLeftTab(item.id)}
                    className={`relative flex w-full flex-col items-center justify-center gap-1 rounded-2xl py-2.5 text-[10px] font-semibold transition ${
                      active
                        ? 'bg-gradient-to-b from-rose-50 to-rose-100/70 text-[#e11d48] font-bold shadow-2xs ring-1 ring-rose-200'
                        : 'text-gray-500 hover:bg-gray-100/80 hover:text-gray-900'
                    }`}
                  >
                    {item.badge ? (
                      <span className="rounded-full bg-[#e11d48] px-1.5 py-0.2 text-[8px] font-bold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                    <IconComp className="h-4 w-4" />
                    <span className="leading-tight text-center">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Nút bật/tắt Chế độ chỉnh sửa nâng cao */}
            <button
              type="button"
              onClick={() => {
                const next = !isAdvancedMode;
                setIsAdvancedMode(next);
                if (!next && (leftTab === 'layers' || leftTab === 'templates' || leftTab === 'backups')) {
                  setLeftTab('quick');
                }
                triggerToast(
                  next
                    ? 'Đã bật Chế độ nâng cao (Mở khóa Quản lý lớp, Đổi mẫu, Tọa độ & Animation Preset)'
                    : 'Đã chuyển về Chế độ điền nội dung đơn giản'
                );
              }}
              className={`flex w-full flex-col items-center justify-center gap-1 rounded-2xl border py-2 text-[9px] font-bold transition ${
                isAdvancedMode
                  ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                  : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-800'
              }`}
              title="Bật/tắt các công cụ nâng cao (Layer, Tọa độ, Đổi mẫu, Preset Animation)"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span className="text-center leading-tight">
                {isAdvancedMode ? 'Nâng cao: BẬT' : 'Chế độ nâng cao'}
              </span>
            </button>
          </div>

          {/* Ngăn kéo nội dung bên trái (Rộng 320px - rộng rãi, dễ đọc, dễ thao tác) */}
          <div className="editor-library-content flex w-[320px] flex-col overflow-hidden bg-white">
            {/* Thanh tìm kiếm chung cho các tab nội dung (Thông tin / Sửa chữ / Các lớp) */}
            {(leftTab === 'quick' || leftTab === 'text' || leftTab === 'layers') && (
              <div className="border-b border-gray-100 bg-rose-50/30 p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    aria-label="Tìm nhanh chữ trên thiệp"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm nhanh chữ trên thiệp (VD: tên, ngày, địa chỉ...)"
                    className="w-full rounded-xl border border-gray-200 bg-white py-1.5 pr-7 pl-8 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#e11d48] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute top-1/2 right-2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB: LỊCH & SỰ KIỆN (ĐỒNG BỘ NGÀY GIỜ, ĐẾM NGƯỢC, NHẮC LỊCH)   */}
            {/* =============================================================== */}
            {leftTab === 'calendar_events' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#e11d48]">
                      🗓️ Lịch cưới & Sự kiện
                    </h2>
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                      Nguồn dữ liệu gốc
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Đổi ngày 1 lần — Bìa, lịch tháng, đếm ngược & nhắc lịch tự động tính lại cùng lúc
                  </p>
                </div>

                <div className="flex-1 space-y-3.5 overflow-y-auto p-3">
                  {(() => {
                    const shared = page.settings.sharedData || createDefaultSharedData();
                    const derived = deriveWeddingDateFields(
                      shared.weddingDate,
                      shared.ceremonyTime
                    );
                    const calendarNode = nodes.find((n) => n.type === 'calendar');

                    return (
                      <>
                        {/* KHỐI 1: CHỌN NGÀY CƯỚI GỐC & TỰ ĐỘNG SUY RA THỨ / THÁNG */}
                        <div className="rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50/80 via-white to-rose-50/40 p-3 shadow-2xs space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#e11d48]">
                              1. Ngày cưới chính (Trường gốc)
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                              Chống lệch thứ/ngày
                            </span>
                          </div>

                          <div>
                            <label htmlFor="editor-wedding-date" className="block text-[11px] font-bold text-gray-700">
                              Chọn ngày cưới trên lịch:
                            </label>
                            <input
                              type="date"
                              id="editor-wedding-date"
                              value={shared.weddingDate}
                              onChange={(e) => {
                                const newDate = e.target.value;
                                if (!newDate) return;
                                const newDerived = deriveWeddingDateFields(
                                  newDate,
                                  shared.ceremonyTime
                                );
                                updateSharedData(
                                  { weddingDate: newDate },
                                  ['weddingDate', 'dayOfWeek', 'calendar'],
                                  `Đã đồng bộ ngày ${newDerived.slashFormat} (${newDerived.dayOfWeekVi}) trên toàn thiệp!`
                                );
                              }}
                              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-900 shadow-2xs focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>

                          {/* BẢNG TỰ ĐỘNG TÍNH TOÁN DẪN XUẤT (READ-ONLY DERIVED PILLS) */}
                          <div className="rounded-xl border border-rose-100 bg-white/90 p-2.5 space-y-1.5">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              ⚡ Hệ thống tự động tính & đồng bộ:
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <span className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-extrabold text-[#e11d48]">
                                {derived.dayOfWeekVi}
                              </span>
                              <span className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-extrabold text-[#e11d48]">
                                {derived.slashFormat}
                              </span>
                              <span className="rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-700">
                                {derived.enCoverFormat}
                              </span>
                              <span className="rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-700">
                                Lịch: Thg {derived.month}/{derived.year} (Khoanh {derived.day})
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500">
                              ✓ Không cho sửa nhầm thứ độc lập với ngày, đảm bảo 100% khớp lịch.
                            </p>
                          </div>
                        </div>

                        {/* KHỐI 2: KHUNG GIỜ LỄ & TIỆC */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-3 shadow-2xs space-y-2.5">
                          <span className="text-xs font-bold text-gray-800">
                            2. Khung giờ đón khách & Khai tiệc
                          </span>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label htmlFor="editor-ceremony-time" className="block text-[10px] font-bold text-gray-600">
                                ⏰ Giờ đón khách / Lễ
                              </label>
                              <input
                                type="time"
                                id="editor-ceremony-time"
                                aria-label="Giờ đón khách hoặc giờ lễ"
                                value={shared.ceremonyTime}
                                onChange={(e) =>
                                  updateSharedData(
                                    { ceremonyTime: e.target.value },
                                    ['ceremonyTime']
                                  )
                                }
                                className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:border-[#e11d48] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label htmlFor="editor-reception-time" className="block text-[10px] font-bold text-gray-600">
                                🥂 Giờ khai tiệc rượu
                              </label>
                              <input
                                type="time"
                                id="editor-reception-time"
                                aria-label="Giờ khai tiệc rượu"
                                value={shared.receptionTime}
                                onChange={(e) =>
                                  updateSharedData(
                                    { receptionTime: e.target.value },
                                    ['receptionTime']
                                  )
                                }
                                className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:border-[#e11d48] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* KHỐI 3: ĐỊA ĐIỂM & BẢN ĐỒ CHỈ ĐƯỜNG */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-3 shadow-2xs space-y-2.5">
                          <span className="text-xs font-bold text-gray-800">
                            3. Địa điểm tổ chức & Bản đồ chỉ đường
                          </span>

                          <div>
                            <label htmlFor="editor-venue-name" className="block text-[10px] font-bold text-gray-600">
                              Tên Trung tâm tiệc cưới / Tư gia
                            </label>
                            <input
                              type="text"
                              id="editor-venue-name"
                              value={shared.venueName}
                              onChange={(e) =>
                                updateSharedData(
                                  { venueName: e.target.value },
                                  ['venueName']
                                )
                              }
                              placeholder="VD: Trung tâm Hội nghị Tiệc cưới Diamond Palace"
                              className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label htmlFor="editor-venue-address" className="block text-[10px] font-bold text-gray-600">
                              Địa chỉ chi tiết (Hiện trên thiệp & Google Calendar)
                            </label>
                            <input
                              type="text"
                              id="editor-venue-address"
                              value={shared.venueAddress}
                              onChange={(e) =>
                                updateSharedData(
                                  { venueAddress: e.target.value },
                                  ['venueAddress']
                                )
                              }
                              placeholder="VD: Số 123 Đường Nguyễn Trãi, Phường 2, Quận 5, TP.HCM"
                              className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label htmlFor="editor-map-url" className="block text-[10px] font-bold text-gray-600">
                              Đường link Google Maps chỉ đường
                            </label>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <input
                                type="text"
                                id="editor-map-url"
                                value={shared.mapUrl || ''}
                                onChange={(e) =>
                                  updateSharedData({ mapUrl: e.target.value })
                                }
                                placeholder="https://maps.app.goo.gl/..."
                                className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                              />
                              <a
                                href={
                                  buildGoogleMapsUrls(
                                    shared.mapUrl || page.settings.mapUrl,
                                    `${shared.venueName}, ${shared.venueAddress}`
                                  ).openUrl
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#e11d48] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-rose-700"
                                title="Mở thử link Google Maps"
                              >
                                <span>Thử</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>

                        {/* KHỐI 4: TÙY CHỌN ĐỒNG BỘ TOÀN CỤC */}
                        <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-3 space-y-2">
                          <span className="text-xs font-bold text-gray-800">
                            4. Tùy chọn đồng bộ dữ liệu
                          </span>

                          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-gray-700">
                            <span>Đồng bộ ngày trên toàn thiệp</span>
                            <input
                              type="checkbox"
                              checked={shared.syncDateEverywhere !== false}
                              onChange={(e) =>
                                updateSharedData({ syncDateEverywhere: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#e11d48]"
                            />
                          </label>

                          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-gray-700">
                            <span>Đồng bộ đếm ngược (Countdown)</span>
                            <input
                              type="checkbox"
                              checked={shared.syncCountdown !== false}
                              onChange={(e) =>
                                updateSharedData({ syncCountdown: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#e11d48]"
                            />
                          </label>

                          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-gray-700">
                            <span>Đồng bộ nút thêm vào Lịch cho khách</span>
                            <input
                              type="checkbox"
                              checked={page.settings.showAddToCalendarButton !== false}
                              onChange={(e) =>
                                updatePageSettings({
                                  showAddToCalendarButton: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-[#e11d48]"
                            />
                          </label>
                        </div>

                        {/* KHỐI 5: HÀNH ĐỘNG THỬ NGHIỆM TIỆN ÍCH LỊCH (ADD TO CALENDAR & ICS) */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-bold text-gray-700">
                            Tiện ích lịch dành cho khách mời:
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const url = buildGoogleCalendarUrl(shared);
                                window.open(url, '_blank', 'noopener,noreferrer');
                                triggerToast('Đã mở liên kết Google Calendar tạo sự kiện cưới');
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white py-2 text-[11px] font-bold text-gray-700 shadow-2xs hover:border-[#e11d48] hover:text-[#e11d48]"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-[#e11d48]" />
                              <span>Google Calendar</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                downloadWeddingIcsFile(shared);
                                triggerToast('Đã tải xuống tệp wedding-invite.ics cho Apple/Outlook');
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white py-2 text-[11px] font-bold text-gray-700 shadow-2xs hover:border-[#e11d48] hover:text-[#e11d48]"
                            >
                              <Download className="h-3.5 w-3.5 text-blue-600" />
                              <span>Tải file .ics</span>
                            </button>
                          </div>
                        </div>

                        {/* NÚT CUỘN NHANH ĐẾN TỜ LỊCH TRÊN THIỆP */}
                        {calendarNode && (
                          <button
                            type="button"
                            onClick={() => handleSelectAndFocusNode(calendarNode.nodeId)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-50 py-2.5 text-xs font-bold text-[#e11d48] ring-1 ring-rose-200 transition hover:bg-rose-100"
                          >
                            <Calendar className="h-4 w-4" />
                            <span>👉 Cuộn đến Tờ Lịch trên thiệp</span>
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 1: THÔNG TIN (ĐỒNG BỘ TÊN CÔ DÂU CHÚ RỂ + ĐIỀN NỘI DUNG)     */}
            {/* =============================================================== */}
            {leftTab === 'quick' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#e11d48]">
                      ✨ Thông tin & Điền nội dung nhanh
                    </h2>
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-[#e11d48]">
                      {nodes.filter((n) => n.type === 'text' || n.type === 'photo').length} mục
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Nhập 1 lần — Tự động đồng bộ tên & ngày giờ trên toàn bộ thiệp
                  </p>
                </div>

                <div className="flex-1 space-y-3.5 overflow-y-auto p-3">
                  {/* KHỐI ĐỒNG BỘ TÊN CÔ DÂU & CHÚ RỂ TOÀN THIỆP (SINGLE SOURCE OF TRUTH) */}
                  {(() => {
                    const shared = page.settings.sharedData || createDefaultSharedData();
                    const derived = deriveWeddingDateFields(
                      shared.weddingDate,
                      shared.ceremonyTime
                    );
                    return (
                      <div className="rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50/80 via-white to-rose-50/40 p-3 shadow-2xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#e11d48]">
                            <Heart className="h-3.5 w-3.5 fill-current" />
                            <span>Đồng bộ thông tin gốc toàn thiệp</span>
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                            1 giá trị → Nhiều vị trí
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label htmlFor="editor-groom-name" className="block text-[10px] font-bold text-gray-600">
                              🤵 Tên Chú Rể
                            </label>
                            <input
                              type="text"
                              id="editor-groom-name"
                              aria-label="Tên chú rể"
                              value={shared.groomName}
                              onChange={(e) =>
                                updateSharedData(
                                  { groomName: e.target.value },
                                  ['groomName']
                                )
                              }
                              placeholder="VD: Minh Quân"
                              className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="editor-bride-name" className="block text-[10px] font-bold text-gray-600">
                              👰 Tên Cô Dâu
                            </label>
                            <input
                              type="text"
                              id="editor-bride-name"
                              aria-label="Tên cô dâu"
                              value={shared.brideName}
                              onChange={(e) =>
                                updateSharedData(
                                  { brideName: e.target.value },
                                  ['brideName']
                                )
                              }
                              placeholder="VD: Thùy Linh"
                              className="mt-0.5 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-rose-100 bg-white/90 px-2.5 py-1.5 text-[11px]">
                          <div>
                            <span className="font-semibold text-gray-500">Ngày cưới: </span>
                            <span className="font-extrabold text-gray-900">
                              {derived.dayOfWeekVi}, {derived.slashFormat}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setLeftTab('calendar_events')}
                            className="font-bold text-[#e11d48] hover:underline"
                          >
                            Đổi ngày/giờ →
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                  {storyChapters.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center">
                      <p className="text-xs font-semibold text-gray-600">
                        Không tìm thấy mục nào khớp với “{searchQuery}”
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="mt-2 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-[#e11d48] hover:bg-rose-100"
                      >
                        Xóa bộ lọc tìm kiếm
                      </button>
                    </div>
                  ) : null}
                  {storyChapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs"
                    >
                      <div className="border-b border-gray-100 bg-gradient-to-r from-rose-50/70 to-white px-3 py-2">
                        <h3 className="text-xs font-bold text-gray-900">{chapter.title}</h3>
                        <p className="text-[10px] text-gray-500">{chapter.subtitle}</p>
                      </div>

                      <div className="divide-y divide-gray-100 p-2.5 space-y-2.5">
                        {chapter.items.map((node) => {
                          const isSelected = selectedNodeId === node.nodeId;
                          if (node.type === 'text') {
                            const val =
                              page.designState[node.nodeId]?.text !== undefined
                                ? page.designState[node.nodeId]?.text
                                : node.defaultText || '';
                            const isEdited = page.designState[node.nodeId]?.text !== undefined;
                            const nodeMapUrl = page.designState[node.nodeId]?.mapUrl || '';
                            const isAddressLike =
                              Boolean(nodeMapUrl) || isLikelyAddressOrMapNode(val, node.label);

                            return (
                              <div
                                key={node.nodeId}
                                className={`pt-2 first:pt-0 rounded-xl p-2 transition ${
                                  isSelected
                                    ? 'bg-rose-50/60 ring-1 ring-[#e11d48]'
                                    : 'hover:bg-gray-50'
                                }`}
                              >
                                <div className="mb-1 flex items-center justify-between text-[10px]">
                                  <span className="inline-flex items-center gap-1 font-semibold text-gray-500">
                                    {isAddressLike ? (
                                      <MapPin className="h-3 w-3 text-[#e11d48]" />
                                    ) : (
                                      <Type className="h-3 w-3 text-[#e11d48]" />
                                    )}
                                    {isEdited ? (
                                      <span className="text-emerald-600">✓ Đã sửa nội dung</span>
                                    ) : isAddressLike ? (
                                      <span className="text-[#e11d48]">Địa chỉ / Chỉ đường</span>
                                    ) : (
                                      <span>Nội dung chữ</span>
                                    )}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleSelectAndFocusNode(node.nodeId)}
                                    className="font-semibold text-[#e11d48] hover:underline"
                                  >
                                    Đổi phông/màu →
                                  </button>
                                </div>
                                <textarea
                                  rows={val && val.length > 42 ? 2 : 1}
                                  aria-label={`Nội dung chữ: ${node.label}`}
                                  value={val}
                                  onFocus={() => handleSelectAndFocusNode(node.nodeId)}
                                  onChange={(e) =>
                                    updateNodeOverride(node.nodeId, {
                                      type: 'text',
                                      text: e.target.value,
                                    })
                                  }
                                  className="w-full resize-none rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                                />
                                {isAddressLike && (
                                  <div className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50/40 p-1.5">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#e11d48]" />
                                    <input
                                      type="text"
                                      aria-label={`Đường link chỉ đường cho ${node.label}`}
                                      value={nodeMapUrl}
                                      onFocus={() => handleSelectAndFocusNode(node.nodeId)}
                                      onChange={(e) =>
                                        updateNodeOverride(node.nodeId, {
                                          type: 'text',
                                          mapUrl: e.target.value,
                                        })
                                      }
                                      placeholder="Dán link Google Maps chỉ đường tại đây..."
                                      className="min-w-0 flex-1 rounded border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-800 focus:border-[#e11d48] focus:outline-none"
                                    />
                                    <a
                                      href={
                                        buildGoogleMapsUrls(
                                          nodeMapUrl || page.settings.mapUrl,
                                          val || page.settings.venueAddress
                                        ).openUrl
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex shrink-0 items-center gap-1 rounded bg-[#e11d48] px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                                      title="Mở thử bản đồ Google Maps"
                                    >
                                      <span>Mở bản đồ</span>
                                      <ExternalLink className="h-2.5 w-2.5" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (node.type === 'map') {
                            const mapUrlVal =
                              page.designState[node.nodeId]?.mapUrl || page.settings.mapUrl || '';
                            const mapQueryVal =
                              page.designState[node.nodeId]?.mapQuery ||
                              page.settings.venueAddress ||
                              '';
                            const { openUrl } = buildGoogleMapsUrls(mapUrlVal, mapQueryVal);
                            return (
                              <div
                                key={node.nodeId}
                                onClick={() => handleSelectAndFocusNode(node.nodeId)}
                                className={`pt-2 first:pt-0 rounded-xl border border-rose-200 bg-rose-50/40 p-2.5 space-y-2 transition ${
                                  isSelected ? 'ring-2 ring-[#e11d48]' : 'hover:bg-rose-50/70'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                                    <MapPin className="h-4 w-4 text-[#e11d48]" />
                                    <span>Bản đồ đám cưới (Google Maps)</span>
                                  </span>
                                  <a
                                    href={openUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                                  >
                                    <span>Mở bản đồ</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                                <input
                                  type="text"
                                  aria-label={`Địa chỉ hiển thị trên bản đồ: ${node.label}`}
                                  value={mapQueryVal}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    updateNodeOverride(node.nodeId, {
                                      type: 'map',
                                      mapQuery: e.target.value,
                                    });
                                    updatePageSettings({ venueAddress: e.target.value });
                                  }}
                                  placeholder="Nhập địa chỉ hiển thị trên bản đồ..."
                                  className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900"
                                />
                                <input
                                  type="text"
                                  aria-label={`Link Google Maps chỉ đường: ${node.label}`}
                                  value={mapUrlVal}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    updateNodeOverride(node.nodeId, {
                                      type: 'map',
                                      mapUrl: e.target.value,
                                    });
                                    updatePageSettings({ mapUrl: e.target.value });
                                  }}
                                  placeholder="Hoặc dán link Google Maps (https://maps.app.goo.gl/...)"
                                  className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900"
                                />
                              </div>
                            );
                          }

                          if (node.type === 'qrgift') {
                            return (
                              <div
                                key={node.nodeId}
                                onClick={() => {
                                  handleSelectAndFocusNode(node.nodeId);
                                  handleOpenGiftModalOnCanvas();
                                }}
                                className={`pt-2 first:pt-0 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/50 p-2.5 transition ${
                                  isSelected ? 'ring-2 ring-[#e11d48]' : 'hover:bg-rose-50'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e11d48] text-white shadow-2xs">
                                    <Gift className="h-5 w-5" />
                                  </span>
                                  <div>
                                    <p className="text-xs font-bold text-gray-900">
                                      Hộp quà mừng cưới trên thiệp
                                    </p>
                                    <p className="text-[11px] font-semibold text-[#e11d48]">
                                      💝 Chứa mã QR Cô Dâu & Chú Rể
                                    </p>
                                  </div>
                                </div>
                                <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#e11d48] shadow-2xs">
                                  Xem & Sửa QR →
                                </span>
                              </div>
                            );
                          }

                          if (node.type === 'calendar') {
                            const calMonth =
                              page.designState[node.nodeId]?.calendarMonth ??
                              node.defaultCalendarMonth ??
                              12;
                            const calYear =
                              page.designState[node.nodeId]?.calendarYear ??
                              node.defaultCalendarYear ??
                              2025;
                            const calDays =
                              page.designState[node.nodeId]?.calendarDays ??
                              node.defaultCalendarDays ?? [25];
                            return (
                              <div
                                key={node.nodeId}
                                onClick={() => handleSelectAndFocusNode(node.nodeId)}
                                className={`pt-2 first:pt-0 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/50 p-2.5 transition ${
                                  isSelected ? 'ring-2 ring-[#e11d48]' : 'hover:bg-rose-50'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e11d48] text-white shadow-2xs">
                                    <Calendar className="h-5 w-5" />
                                  </span>
                                  <div>
                                    <p className="text-xs font-bold text-gray-900">
                                      Lịch cưới: Tháng {calMonth}/{calYear}
                                    </p>
                                    <p className="text-[11px] font-semibold text-[#e11d48]">
                                      ❤️ Ngày gắn tim: Ngày {calDays.join(', ')}
                                    </p>
                                  </div>
                                </div>
                                <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#e11d48] shadow-2xs">
                                  Đổi ngày →
                                </span>
                              </div>
                            );
                          }

                          // Nếu là Khung Ảnh trong phần Câu chuyện
                          const currentImg =
                            page.designState[node.nodeId]?.imageUrl || node.defaultImageUrl;
                          const isPhotoReplaced = Boolean(page.designState[node.nodeId]?.imageUrl);
                          return (
                            <div
                              key={node.nodeId}
                              onClick={() => handleSelectAndFocusNode(node.nodeId)}
                              className={`pt-2 first:pt-0 flex cursor-pointer items-center gap-3 rounded-xl p-2 transition ${
                                isSelected
                                  ? 'bg-rose-50/60 ring-1 ring-[#e11d48]'
                                  : 'hover:bg-gray-50'
                              }`}
                            >
                              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                                {currentImg ? (
                                  <img
                                    src={currentImg}
                                    alt={node.label}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-gray-400">
                                    <ImageIcon className="h-5 w-5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-gray-800">
                                    Khung ảnh cưới
                                  </span>
                                  {isPhotoReplaced && (
                                    <span className="rounded-full bg-emerald-50 px-1.5 py-0.2 text-[9px] font-bold text-emerald-700">
                                      Đã thay
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1.5 flex items-center gap-1.5">
                                  <label
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#e11d48] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 focus-within:ring-2 focus-within:ring-rose-700 focus-within:ring-offset-2"
                                  >
                                    <Upload className="h-3 w-3" />
                                    <span>Đổi ảnh này</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      aria-label={`Đổi ảnh: ${node.label}`}
                                      onChange={(e) => handlePhotoFileUpload(node.nodeId, e)}
                                      className="sr-only"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectAndFocusNode(node.nodeId);
                                    }}
                                    className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-[10px] font-semibold text-gray-600 hover:bg-gray-100"
                                  >
                                    Căn khung
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 2: SỬA NHANH TOÀN BỘ CHỮ TRÊN THIỆP                          */}
            {/* =============================================================== */}
            {leftTab === 'text' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    ✍️ Tất cả dòng chữ trên thiệp (
                    {filteredNodes.filter((n) => n.type === 'text').length})
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Nhập nội dung mới bên dưới hoặc nhấp đúp trực tiếp vào chữ trên thiệp
                  </p>
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                  {filteredNodes
                    .filter((n) => n.type === 'text')
                    .map((node, index) => {
                      const val =
                        page.designState[node.nodeId]?.text !== undefined
                          ? page.designState[node.nodeId]?.text
                          : node.defaultText || '';
                      return (
                        <div
                          key={node.nodeId}
                          className={`rounded-2xl border p-2.5 transition ${
                            selectedNodeId === node.nodeId
                              ? 'border-[#e11d48] bg-rose-50/40'
                              : 'border-gray-200 bg-gray-50/40 hover:bg-white'
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-gray-500">
                            <span>Mục chữ #{index + 1}</span>
                            <button
                              type="button"
                              onClick={() => handleSelectAndFocusNode(node.nodeId)}
                              className="text-[#e11d48] hover:underline"
                            >
                              Chọn phông & màu →
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            aria-label={`Nội dung mục chữ ${index + 1}`}
                            value={val}
                            onFocus={() => handleSelectAndFocusNode(node.nodeId)}
                            onChange={(e) =>
                              updateNodeOverride(node.nodeId, {
                                type: 'text',
                                text: e.target.value,
                              })
                            }
                            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-[#e11d48] focus:outline-none"
                          />
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 3: ALBUM & THAY ẢNH CƯỚI                                     */}
            {/* =============================================================== */}
            {leftTab === 'photos' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    📸 Album & Khung ảnh ({nodes.filter((n) => n.type === 'photo').length} ảnh)
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Ảnh tải lên sẽ tự động lồng khít vào khung & mặt nạ nghệ thuật của mẫu
                  </p>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto p-3">
                  {nodes
                    .filter((n) => n.type === 'photo')
                    .map((node, idx) => {
                      const currentImg =
                        page.designState[node.nodeId]?.imageUrl || node.defaultImageUrl;
                      const isCustom = Boolean(page.designState[node.nodeId]?.imageUrl);
                      return (
                        <div
                          key={node.nodeId}
                          onClick={() => handleSelectAndFocusNode(node.nodeId)}
                          className={`cursor-pointer rounded-2xl border p-3 transition ${
                            selectedNodeId === node.nodeId
                              ? 'border-[#e11d48] bg-rose-50/40 shadow-2xs'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                              {currentImg ? (
                                <img
                                  src={currentImg}
                                  alt={`Ảnh ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-gray-400">
                                  <ImageIcon className="h-5 w-5" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-bold text-gray-800">
                                  Ảnh cưới #{idx + 1}
                                </p>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                    isCustom
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-gray-100 text-gray-500'
                                  }`}
                                >
                                  {isCustom ? 'Ảnh của bạn' : 'Ảnh mẫu'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-gray-500">
                                Khung: {node.width}×{node.height}px
                              </p>
                              <div className="mt-2 flex items-center gap-1.5">
                                <label
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#e11d48] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-700 focus-within:ring-2 focus-within:ring-rose-700 focus-within:ring-offset-2"
                                >
                                  <Upload className="h-3 w-3" />
                                  <span>Chọn ảnh mới</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    aria-label={`Chọn ảnh mới: ${node.label}`}
                                    onChange={(e) => handlePhotoFileUpload(node.nodeId, e)}
                                    className="sr-only"
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 4: NHẠC NỀN & HIỆU ỨNG CÁNH HOA RƠI                          */}
            {/* =============================================================== */}
            {leftTab === 'audio' && (
              <div className="flex h-full flex-col overflow-y-auto p-3.5 space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                      🎵 Kho 24+ Bản Nhạc Cưới Tuyển Chọn
                    </h2>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                      24 bài
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Nghe thử trực tiếp từng bài hát và chọn giai điệu lãng mạn phát khi mở thiệp
                  </p>
                </div>

                {/* Phân loại thể loại nhạc */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'vietnam', label: '🇻🇳 Nhạc Việt' },
                      { id: 'intl', label: '🌍 Quốc tế' },
                      { id: 'joyful', label: '🎉 Vui tươi' },
                      { id: 'classical', label: '🎻 Lễ đường' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setAudioCategoryFilter(cat.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        audioCategoryFilter === cat.id
                          ? 'bg-[#e11d48] text-white shadow-xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-700">
                      Danh sách bài hát ({filteredAudioTracks.length})
                    </label>
                    {page.settings.audioTitle && (
                      <span className="inline-flex items-center gap-1 max-w-[170px] truncate text-[10px] text-[#e11d48] font-semibold">
                        <Volume2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">Đang chọn: {page.settings.audioTitle}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                    {filteredAudioTracks.map((track) => {
                      const selected = page.settings.audioKey === track.key;
                      const isPlaying = previewingAudioKey === track.key;
                      return (
                        <div
                          key={track.key}
                          className={`group flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 transition ${
                            selected
                              ? 'border-[#e11d48] bg-rose-50/80 shadow-xs ring-1 ring-[#e11d48]/20'
                              : 'border-gray-200 bg-white hover:border-rose-200 hover:bg-gray-50/80'
                          }`}
                        >
                          {/* Nút nghe thử Play/Pause */}
                          <button
                            type="button"
                            onClick={() => handleTogglePreviewAudio(track)}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                              isPlaying
                                ? 'bg-[#e11d48] text-white shadow-xs ring-2 ring-rose-200 animate-pulse'
                                : 'bg-gray-100 text-gray-700 hover:bg-rose-100 hover:text-[#e11d48]'
                            }`}
                            title={isPlaying ? 'Dừng nghe thử' : `Nghe thử: ${track.title}`}
                          >
                            {isPlaying ? (
                              <Pause className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5 ml-0.5" />
                            )}
                          </button>

                          {/* Thông tin bài hát */}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-gray-800">
                              {track.title}
                              {track.artist && (
                                <span className="ml-1 text-[11px] font-normal text-gray-400">
                                  - {track.artist}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[10px] text-gray-500">{track.mood}</p>
                          </div>

                          {/* Nút Chọn bài hát */}
                          <button
                            type="button"
                            onClick={() => {
                              updatePageSettings({
                                audioKey: track.key,
                                audioTitle: track.title,
                                audioUrl: track.url,
                              });
                              triggerToast(`Đã chọn nhạc cưới: ${track.title}`);
                            }}
                            className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                              selected
                                ? 'bg-[#e11d48] text-white'
                                : 'bg-rose-50 text-[#e11d48] hover:bg-rose-100'
                            }`}
                          >
                            {selected ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="h-3 w-3" /> Đã chọn
                              </span>
                            ) : (
                              'Chọn'
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <label className="block text-xs font-bold text-gray-700">
                    Hiệu ứng bay lãng mạn trên màn hình
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'hearts', label: '💕 Tim hồng rơi' },
                        { id: 'petals', label: '🌸 Cánh hoa đào' },
                        { id: 'sparkles', label: '✨ Ánh sao lấp lánh' },
                        { id: 'none', label: '🚫 Tắt hiệu ứng' },
                      ] as const
                    ).map((eff) => (
                      <button
                        key={eff.id}
                        type="button"
                        onClick={() => updatePageSettings({ snowflakeEffect: eff.id })}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          page.settings.snowflakeEffect === eff.id
                            ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {eff.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
                  <label className="flex cursor-pointer items-start justify-between gap-3 text-xs font-semibold text-gray-700">
                    <div>
                      <span>Tự động cuộn êm đềm khi mở thư (42px/s)</span>
                      <p className="mt-0.5 text-[10px] font-normal leading-snug text-gray-500">
                        Khi khách mở phong thư, trang thiệp sẽ tự động cuộn xuống nhẹ nhàng để đọc trọn vẹn thông điệp cưới; tự dừng ngay lập tức khi khách chạm hoặc vuốt màn hình.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={page.settings.autoScroll}
                      onChange={(e) => updatePageSettings({ autoScroll: e.target.checked })}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#e11d48]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-gray-700">
                    <span>Hiển thị thanh nút tiện ích cho khách</span>
                    <input
                      type="checkbox"
                      checked={page.settings.showBottomToolbar}
                      onChange={(e) => updatePageSettings({ showBottomToolbar: e.target.checked })}
                      className="h-4 w-4 accent-[#e11d48]"
                    />
                  </label>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <label htmlFor="editor-animation-preset" className="block text-xs font-bold text-gray-700">
                    🎬 Phong cách chuyển động & Animation
                  </label>
                  <select
                    id="editor-animation-preset"
                    aria-label="Phong cách chuyển động và animation"
                    value={page.settings.animationPreset || 'default'}
                    onChange={(e) =>
                      updatePageSettings({
                        animationPreset: e.target.value as CineLoveAnimationPreset,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:border-[#e11d48] focus:outline-none"
                  >
                    <option value="default">Mặc định thiết kế gốc của mẫu</option>
                    <option value="fade_soft">Mờ dần dịu nhẹ (Fade in)</option>
                    <option value="romantic_float">Lơ lửng lãng mạn (Floating)</option>
                    <option value="cinematic_zoom">Phóng to điện ảnh (Cinematic Zoom)</option>
                    <option value="none">Tối giản (Tắt hiệu ứng chuyển động)</option>
                  </select>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
                  <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-gray-700">
                    <span>Tối ưu mượt mà cho điện thoại cấu hình yếu</span>
                    <input
                      type="checkbox"
                      checked={page.settings.reduceMotionOnLowEnd !== false}
                      onChange={(e) =>
                        updatePageSettings({ reduceMotionOnLowEnd: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#e11d48]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 5: HỘP MỪNG CƯỚI QR (VIETQR + TẢI ẢNH QR CÔ DÂU CHÚ RỂ)     */}
            {/* =============================================================== */}
            {leftTab === 'qrgift' && (
              <div className="flex h-full flex-col overflow-y-auto p-3.5 space-y-4">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    💝 Hộp mừng cưới QR Cô Dâu & Chú Rể
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Khi khách mời nhấp vào Hộp quà trên thiệp, mã QR của cả Chú Rể & Cô Dâu sẽ hiện ra
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenGiftModalOnCanvas}
                    className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e11d48] to-[#ff007a] py-2.5 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
                  >
                    <Gift className="h-4 w-4" />
                    <span>🎁 Mở xem Hộp quà QR ngay trên thiệp</span>
                  </button>
                </div>

                {page.settings.qrBankAccounts.map((acc, idx) => {
                  const previewQrUrl = getBankQrImageUrl(acc);
                  return (
                    <div
                      key={acc.id}
                      className="space-y-2.5 rounded-2xl border border-rose-100 bg-rose-50/30 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-block rounded-full bg-[#e11d48] px-3 py-0.5 text-[11px] font-bold text-white">
                          {acc.role === 'groom' ? '🤵 Nhà Trai / Chú Rể' : '👰 Nhà Gái / Cô Dâu'}
                        </span>
                        {acc.qrImageUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...page.settings.qrBankAccounts];
                              list[idx] = { ...acc, qrImageUrl: undefined };
                              updatePageSettings({ qrBankAccounts: list });
                              triggerToast('Đã chuyển về mã VietQR tự động');
                            }}
                            className="text-[10px] font-semibold text-gray-500 hover:text-[#e11d48]"
                          >
                            Dùng VietQR tự động
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-2.5">
                        <img
                          src={previewQrUrl}
                          alt={acc.accountHolder}
                          className="h-20 w-20 shrink-0 rounded-lg border border-gray-100 object-contain"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-[11px] font-bold text-gray-800">
                            {acc.qrImageUrl ? 'Ảnh QR tải lên từ máy' : 'Mã VietQR tự động theo STK'}
                          </p>
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-[#e11d48] ring-1 ring-rose-200 transition hover:bg-rose-100 focus-within:ring-2 focus-within:ring-rose-700 focus-within:ring-offset-2">
                            <Upload className="h-3 w-3" />
                            <span>Tải ảnh QR của bạn</span>
                            <input
                              type="file"
                              accept="image/*"
                              aria-label={`Tải ảnh QR tài khoản ${idx + 1}`}
                              onChange={(e) => handleBankQrFileUpload(idx, e)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label htmlFor={`editor-bank-name-${idx}`} className="block text-[11px] font-semibold text-gray-600">
                          Tên Ngân hàng (VD: Vietcombank, MB, Techcombank)
                        </label>
                        <input
                          type="text"
                          id={`editor-bank-name-${idx}`}
                          aria-label={`Tên ngân hàng tài khoản ${idx + 1}`}
                          value={acc.bankName}
                          onChange={(e) => {
                            const list = [...page.settings.qrBankAccounts];
                            list[idx] = { ...acc, bankName: e.target.value };
                            updatePageSettings({ qrBankAccounts: list });
                          }}
                          className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label htmlFor={`editor-bank-number-${idx}`} className="block text-[11px] font-semibold text-gray-600">
                          Số tài khoản
                        </label>
                        <input
                          type="text"
                          id={`editor-bank-number-${idx}`}
                          aria-label={`Số tài khoản ngân hàng ${idx + 1}`}
                          value={acc.accountNumber}
                          onChange={(e) => {
                            const list = [...page.settings.qrBankAccounts];
                            list[idx] = { ...acc, accountNumber: e.target.value };
                            updatePageSettings({ qrBankAccounts: list });
                          }}
                          className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label htmlFor={`editor-bank-holder-${idx}`} className="block text-[11px] font-semibold text-gray-600">
                          Họ tên Chủ tài khoản (Viết hoa không dấu)
                        </label>
                        <input
                          type="text"
                          id={`editor-bank-holder-${idx}`}
                          aria-label={`Họ tên chủ tài khoản ${idx + 1}`}
                          value={acc.accountHolder}
                          onChange={(e) => {
                            const list = [...page.settings.qrBankAccounts];
                            list[idx] = { ...acc, accountHolder: e.target.value };
                            updatePageSettings({ qrBankAccounts: list });
                          }}
                          className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 6: ĐỔI MẪU THIỆP (CÓ CẢNH BÁO & CHECKPOINT SAO LƯU P1)       */}
            {/* =============================================================== */}
            {leftTab === 'templates' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    🎨 Đổi mẫu CineLove ({collectionTemplates.length} mẫu)
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Hệ thống tự động sao lưu bản hiện tại trước khi chuyển mẫu
                  </p>
                </div>
                <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto p-3">
                  {collectionTemplates.map((tpl) => {
                    const isCurrent = tpl.id === page.sourceTemplateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        disabled={isCurrent}
                        aria-label={`${isCurrent ? 'Mẫu đang dùng' : 'Đổi sang mẫu'}: ${tpl.name}`}
                        data-template-switch-id={tpl.id}
                        data-template-switch-source={tpl.source}
                        onClick={() => {
                          if (!isCurrent) { setSaveError(null); setPendingSwitchTemplate(tpl); }
                        }}
                        className={`group cursor-pointer overflow-hidden rounded-2xl border transition ${
                          isCurrent
                            ? 'border-2 border-[#e11d48] bg-rose-50/40'
                            : 'border-gray-200 bg-white hover:border-[#e11d48] hover:shadow-sm'
                        }`}
                      >
                        <div className="aspect-[10/14] w-full overflow-hidden bg-gray-100">
                          <img
                            src={tpl.thumbnailUrl}
                            alt={tpl.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-2 text-center">
                          {tpl.referenceCode && <p className="text-[11px] font-bold text-rose-700">{tpl.referenceCode}</p>}
                          <p className="truncate text-[11px] font-bold text-gray-800">{tpl.name}</p>
                          <span className="text-[10px] font-medium text-[#e11d48]">
                            {isCurrent ? '✓ Mẫu đang dùng' : `Dùng mẫu #${tpl.code}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 7: QUẢN LÝ CÁC LỚP (LAYERS CHO NGƯỜI DÙNG NÂNG CAO)          */}
            {/* =============================================================== */}
            {leftTab === 'layers' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    📑 Danh sách các lớp ({filteredNodes.length})
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Bật/tắt hiển thị hoặc chọn nhanh từng thành phần trên thiệp
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 text-[11px] font-semibold">
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        { id: 'text', label: 'Chữ' },
                        { id: 'photo', label: 'Hình ảnh' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setLayerFilter(f.id)}
                        className={`rounded-lg py-1 transition ${
                          layerFilter === f.id
                            ? 'bg-white text-[#e11d48] shadow-2xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
                  {filteredNodes.map((node) => {
                    const isSelected = node.nodeId === selectedNodeId;
                    const override = page.designState[node.nodeId];
                    const isHidden = Boolean(override?.hidden);
                    const displayLabel =
                      override?.text !== undefined
                        ? override.text.slice(0, 32) || 'Khung chữ trống'
                        : node.label;

                    return (
                      <div
                        key={node.nodeId}
                        onClick={() => handleSelectAndFocusNode(node.nodeId)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                          isSelected
                            ? 'border-[#e11d48] bg-rose-50/70 text-[#e11d48] font-bold'
                            : 'border-gray-100 bg-gray-50/60 text-gray-700 hover:border-gray-200 hover:bg-gray-100/70'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-2xs">
                            {node.type === 'text' ? (
                              <Type className="h-3.5 w-3.5 text-rose-500" />
                            ) : node.type === 'photo' ? (
                              <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
                            ) : (
                              <Mail className="h-3.5 w-3.5 text-amber-500" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate">{displayLabel}</p>
                            <p className="text-[10px] text-gray-400">Vị trí dọc: {node.top}px</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateNodeOverride(node.nodeId, { hidden: !isHidden });
                            triggerToast(isHidden ? 'Đã hiện lại mục này' : 'Đã ẩn mục này trên thiệp');
                          }}
                          title={isHidden ? 'Hiện mục này' : 'Ẩn mục này'}
                          className="rounded-lg p-1 text-gray-400 hover:bg-white hover:text-gray-700"
                        >
                          {isHidden ? (
                            <EyeOff className="h-3.5 w-3.5 text-red-500" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 8: LỊCH SỬ KHÔI PHỤC (TỐI ĐA 3 BẢN / TTL 7 NGÀY - P1 FIX)   */}
            {/* =============================================================== */}
            {leftTab === 'backups' && (
              <div className="flex h-full flex-col overflow-hidden">
                <div className="border-b border-gray-100 px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    🕒 Khôi phục phiên bản ({backups.length}/3 bản lưu)
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Hệ thống tự động giữ 3 mốc chỉnh sửa gần nhất trong 7 ngày để bạn yên tâm thử nghiệm
                  </p>
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                  {backups.length === 0 ? (
                    <p className="py-8 text-center text-xs text-gray-400">
                      Chưa có điểm sao lưu nào.
                    </p>
                  ) : (
                    backups.map((bk) => (
                      <div
                        key={bk.backupId}
                        className="rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-gray-800">
                          <span>Phiên bản #{bk.revision}</span>
                          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#e11d48]">
                            {bk.reason === 'before_template_switch'
                              ? 'Trước khi đổi mẫu'
                              : 'Tự động sao lưu'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-gray-500">
                          Lưu lúc: {new Date(bk.savedAt).toLocaleTimeString('vi-VN')} · Tự xóa sau 7 ngày
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRestoreBackup(bk)}
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white py-2 text-[11px] font-bold text-gray-700 transition hover:border-[#e11d48] hover:text-[#e11d48]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Khôi phục lại mốc này</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          </div>
        </EditorPanel>

        {/* ----------------------------------------------------------------- */}
        {/* VÙNG 2: CENTER CANVAS VIEWPORT (KHUNG 500PX + FLOATING DOCK)        */}
        {/* ----------------------------------------------------------------- */}
        <main
          className={`editor-canvas-workspace relative flex flex-1 flex-col items-center justify-between overflow-hidden transition-colors duration-300 ${viewportBgClass}`}
        >
          {/* Thanh hướng dẫn thân thiện phía trên Canvas */}
          <div className="editor-canvas-hint z-10 mt-2.5 flex items-center gap-2 rounded-full border border-black/5 bg-white/95 px-4 py-1.5 text-xs text-gray-700 shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#e11d48]" />
            <span>
              {compact ? 'Chọn chữ hoặc ảnh, rồi mở Thuộc tính để sửa.' : 'Chọn chữ hoặc ảnh để sửa. Nhấp đúp vào chữ để gõ trực tiếp.'}
            </span>
          </div>

          {/* Khung Canvas 500px chuẩn kiến trúc CineLove */}
          <div ref={viewportRef} className="editor-canvas-scroll flex w-full flex-1 items-start justify-center overflow-y-auto py-3">
            <div className="editor-canvas-placement" style={{ width: 500 * canvasScale, height: canvasHeight * canvasScale }}>
            <div
              style={{
                width: '500px',
                height: `${canvasHeight}px`,
                transform: `scale(${canvasScale})`,
                transformOrigin: 'top left',
              }}
              className="editor-canvas-frame relative overflow-hidden rounded-[26px] border-[5px] border-gray-900 bg-white shadow-[0_24px_65px_rgba(0,0,0,0.22)] transition-transform duration-150"
            >
              {!isEditorCanvasReady && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gray-50/95 backdrop-blur-xs">
                  <div className="relative mb-3 flex items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-200 border-t-[#e11d48]" />
                    <Heart className="absolute h-4 w-4 text-[#e11d48] animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-gray-700">Đang chuẩn bị mẫu thiệp...</p>
                  <p className="mt-0.5 text-[10px] text-gray-400">Đồng bộ nội dung & hình ảnh chất lượng cao</p>
                </div>
              )}
              <iframe
                ref={iframeRef}
                key={`${page.pageId}-${page.sourceTemplateId}`}
                src={page.demoUrl}
                title={`Canvas chỉnh sửa ${page.settings.pageName}`}
                style={{
                  opacity: isEditorCanvasReady ? 1 : 0,
                  transition: 'opacity 0.25s ease',
                }}
                className="h-full w-full border-0 bg-white"
                onLoad={handleCanvasLoad}
              />

              {/* Hộp sửa chữ nhanh ngay trên giao diện khi người dùng Nhấp đúp (Double-Click Inline Editor) */}
              {inlineEditBox &&
                (() => {
                  const targetMeta = nodes.find((n) => n.nodeId === inlineEditBox.nodeId);
                  if (!targetMeta || targetMeta.type !== 'text') return null;
                  const targetOverride = page.designState[inlineEditBox.nodeId];
                  const currentVal =
                    targetOverride?.text !== undefined
                      ? targetOverride.text
                      : targetMeta.defaultText || '';
                  const boxTop = Math.min(
                    Math.max(12, inlineEditBox.top - 8),
                    window.innerHeight - 310
                  );

                  return (
                    <div
                      style={{ top: `${boxTop}px` }}
                      className="absolute right-3 left-3 z-50 rounded-2xl border-2 border-[#e11d48] bg-white/98 p-3 shadow-[0_20px_50px_rgba(225,29,72,0.28)] backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#e11d48]">
                          <Type className="h-3.5 w-3.5" />
                          <span>Gõ thay đổi chữ trực tiếp trên thiệp</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setInlineEditBox(null)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs hover:bg-rose-700"
                          >
                            <Check className="h-3 w-3" />
                            <span>Xong</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInlineEditBox(null)}
                            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            title="Đóng"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        ref={inlineInputRef}
                        aria-label="Nội dung chữ đang chọn"
                        rows={currentVal.length > 48 ? 3 : 2}
                        value={currentVal}
                        onChange={(e) =>
                          updateNodeOverride(inlineEditBox.nodeId, {
                            type: 'text',
                            text: e.target.value,
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setInlineEditBox(null);
                          }
                        }}
                        placeholder="Nhập nội dung chữ mới..."
                        className="w-full rounded-xl border border-rose-200 bg-rose-50/30 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#e11d48] focus:bg-white focus:outline-none"
                      />

                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-gray-500">Màu:</span>
                          {WEDDING_COLOR_PALETTE.slice(0, 6).map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              aria-label={`Màu chữ ${c.name}`}
                              onClick={() =>
                                updateNodeOverride(inlineEditBox.nodeId, {
                                  type: 'text',
                                  color: c.hex,
                                })
                              }
                              style={{ backgroundColor: c.hex }}
                              className="h-4 w-4 rounded-full border border-gray-300 transition hover:scale-115"
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-gray-400">
                          Chữ trên thiệp đang đổi trực tiếp khi bạn gõ
                        </span>
                      </div>
                    </div>
                  );
                })()}
            </div>
            </div>
          </div>

          {/* DẢI ẢNH THUMBNAIL SLOT NẰM DƯỚI CANVAS ([Ảnh bìa] [Ảnh 02] [Ảnh 03]...) */}
          {nodes.filter((n) => n.type === 'photo').length > 0 && (
            <div className="editor-photo-slots z-10 mb-2 flex max-w-[500px] w-full items-center gap-2 overflow-x-auto rounded-2xl border border-black/10 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-md" role="group" aria-label="Chọn vị trí ảnh trên thiệp">
              <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                Vị trí ảnh:
              </span>
              <div className="flex items-center gap-1.5">
                {nodes
                  .filter((n) => n.type === 'photo')
                  .map((photoNode, idx) => {
                    const slotNum = photoNode.photoSlotIndex || idx + 1;
                    const isCover = slotNum === 1;
                    const slotTitle = isCover ? 'Ảnh bìa' : `Ảnh ${String(slotNum).padStart(2, '0')}`;
                    const isSelected = selectedNodeId === photoNode.nodeId;
                    const isHovered = hoveredSlotNodeId === photoNode.nodeId;
                    const overrideImg = page.designState[photoNode.nodeId]?.imageUrl;
                    const displayImg = overrideImg || photoNode.defaultImageUrl;

                    return (
                      <button
                        key={photoNode.nodeId}
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Chỉnh ${slotTitle.toLowerCase()}: ${photoNode.label}`}
                        onMouseEnter={() => setHoveredSlotNodeId(photoNode.nodeId)}
                        onMouseLeave={() => setHoveredSlotNodeId(null)}
                        onClick={() => {
                          handleSelectAndFocusNode(photoNode.nodeId);
                          setRightTab('node');
                        }}
                        className={`group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border p-1 transition ${
                          isSelected
                            ? 'border-[#e11d48] bg-rose-50 ring-2 ring-rose-200'
                            : isHovered
                            ? 'border-rose-300 bg-gray-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                        title={`${slotTitle}: ${photoNode.label} (${photoNode.width}×${photoNode.height}px) - Bấm để căn cúp`}
                      >
                        <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {displayImg ? (
                            <img
                              src={displayImg}
                              alt={slotTitle}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-400">
                              <ImageIcon className="h-3.5 w-3.5" />
                            </div>
                          )}
                          {overrideImg && (
                            <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                          )}
                        </div>
                        <div className="pr-1 text-left">
                          <p className="text-[10px] font-bold text-gray-800 leading-tight">
                            {slotTitle}
                          </p>
                          <span className="text-[9px] text-gray-500">
                            {overrideImg ? 'Đã đổi' : 'Mẫu'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
          </div>
          )}

          {/* Thanh điều khiển nổi dưới chân Canvas (Floating Dock - Khối 4 UI Designer) */}
          {isCanvasMotionDemoPlaying ? (
            <div className="z-10 mb-3 flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-white/20 bg-black/90 p-3 shadow-2xl backdrop-blur-xl text-white animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
                  </span>
                  <span className="font-bold text-rose-300">
                    Đang xem chuyển động thiệp
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] font-semibold text-amber-300">
                    {canvasMotionDemoProgress}%
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleCanvasMute}
                    className="rounded-full p-1 text-gray-300 transition hover:bg-white/15 hover:text-white"
                    title={isCanvasAudioMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
                  >
                    {isCanvasAudioMuted ? (
                      <VolumeX className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-rose-400 animate-pulse" />
                    )}
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-all duration-150"
                  style={{ width: `${canvasMotionDemoProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleCanvasMotionDemo}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95"
                  >
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Tạm dừng</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayCanvasMotionDemo}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95"
                    title="Phát lại từ đầu"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Phát lại</span>
                  </button>
                </div>

                <div className="flex items-center gap-0.5 rounded-xl bg-white/10 p-0.5 text-[11px]">
                  {([0.75, 1, 1.5] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => handleChangeCanvasMotionSpeed(spd)}
                      className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                        canvasMotionDemoSpeed === spd
                          ? 'bg-[#e11d48] text-white shadow-xs'
                          : 'text-gray-300 hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const doc = iframeRef.current?.contentDocument;
                    if (doc) stopMotionDemo(doc);
                    setIsCanvasMotionDemoPlaying(false);
                    setIsCanvasAudioPlaying(false);
                  }}
                  className="rounded-xl bg-rose-600/80 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-600"
                >
                  Dừng Demo
                </button>
              </div>
            </div>
          ) : (
            <div className="editor-canvas-dock z-10 mb-3 flex flex-nowrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white/95 px-3.5 py-1.5 text-xs text-gray-800 shadow-lg backdrop-blur-md" role="group" aria-label="Điều khiển khung thiệp">
              {/* Nút chạy Video Demo ngay trên Canvas */}
              <button
                type="button"
                onClick={handleToggleCanvasMotionDemo}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 px-3.5 py-1 font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 cursor-pointer"
                title="Mô phỏng cuộn mượt và phát nhạc như khách xem thực tế"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Chạy thử</span>
              </button>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Nút đổi nhanh hiệu ứng hạt rơi */}
              <button
                type="button"
                onClick={handleCycleAtmosphericEffect}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition ${
                  page?.settings.snowflakeEffect && page.settings.snowflakeEffect !== 'none'
                    ? 'bg-rose-50 text-[#e11d48] ring-1 ring-rose-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Bấm để đổi nhanh: Cánh hoa đào -> Trái tim -> Ánh sao -> Tắt"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>
                  {page?.settings.snowflakeEffect === 'petals'
                    ? 'Hoa đào'
                    : page?.settings.snowflakeEffect === 'hearts'
                    ? 'Tim hồng'
                    : page?.settings.snowflakeEffect === 'sparkles'
                    ? 'Ánh sao'
                    : 'Hạt rơi'}
                </span>
              </button>

              {/* Nút phát/tắt nhạc nền */}
              <button
                type="button"
                onClick={handleToggleCanvasAudio}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition ${
                  isCanvasAudioPlaying
                    ? 'bg-rose-50 text-[#e11d48] ring-1 ring-rose-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Nghe thử nhạc nền thiệp khi đang sửa"
              >
                <Music
                  className={`h-3.5 w-3.5 ${
                    isCanvasAudioPlaying ? 'text-[#e11d48] animate-bounce' : 'text-gray-500'
                  }`}
                />
                <span className="hidden sm:inline">
                  {isCanvasAudioPlaying ? 'Đang phát nhạc' : 'Nhạc nền'}
                </span>
              </button>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Bật/Tắt chạy animation trực tiếp trên Canvas */}
              <button
                type="button"
                onClick={() => {
                  const next = !isAnimationPlaying;
                  setIsAnimationPlaying(next);
                  triggerToast(
                    next
                      ? '▶️ Đang chạy hiệu ứng chuyển động & animation của thiệp'
                      : '⏸️ Đã tạm dừng hiệu ứng để bạn dễ căn chỉnh nội dung'
                  );
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  isAnimationPlaying
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Bật/Tắt chạy animation trực tiếp trên Canvas khi đang sửa"
              >
                {isAnimationPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-[11px] font-bold">Hiệu ứng: Bật</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-rose-500" />
                    <span className="text-[11px] font-bold">Hiệu ứng: Tắt</span>
                  </>
                )}
              </button>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Chuyển đổi nhanh Bìa Phong Bì <-> Ruột Thiệp */}
              <button
                type="button"
                onClick={handleToggleEnvelope}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold transition ${
                  isEnvelopeOpen
                    ? 'bg-[#e11d48] text-white shadow-2xs'
                    : 'bg-amber-500 text-white shadow-2xs'
                }`}
              >
                {isEnvelopeOpen ? (
                  <>
                    <MailOpen className="h-3.5 w-3.5" />
                    <span>Ruột thiệp (Đóng bìa)</span>
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5" />
                    <span>Bìa thiệp (Mở ruột)</span>
                  </>
                )}
              </button>

              {/* Nút mở nhanh Hộp quà QR Cô Dâu & Chú Rể ngay trên thiệp */}
              <button
                type="button"
                onClick={() => {
                  setLeftTab('qrgift');
                  handleOpenGiftModalOnCanvas();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-bold text-[#e11d48] hover:bg-rose-100"
                title="Xem & sửa Hộp quà mã QR Cô Dâu Chú Rể trên thiệp"
              >
                <Gift className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Hộp quà QR</span>
              </button>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Cuộn nhanh lên đầu / cuối thiệp */}
              <button
                type="button"
                onClick={() => {
                  const doc = iframeRef.current?.contentDocument;
                  if (doc) scrollCanvasPosition(doc, 'top');
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-gray-600 hover:bg-gray-100"
                title="Cuộn lên đầu thiệp"
              >
                <ArrowUpToLine className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const doc = iframeRef.current?.contentDocument;
                  if (doc) scrollCanvasPosition(doc, 'bottom');
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-gray-600 hover:bg-gray-100"
                title="Cuộn xuống cuối thiệp"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-gray-200" />

              {/* Thu phóng */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => { setZoom(z => Math.max(.35, +((autoFit ? canvasScale : z) - .08).toFixed(2))); setAutoFit(false); }}
                  className="rounded-full p-1 text-gray-600 hover:bg-gray-100"
                  title="Thu nhỏ"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setZoom(.92); setAutoFit(true); }}
                  className="editor-canvas-fit w-11 text-center font-bold text-gray-800 hover:text-[#e11d48]"
                  title="Vừa khung làm việc"
                >
                  Vừa khung · {Math.round(canvasScale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => { setZoom(z => Math.min(1.15, +((autoFit ? canvasScale : z) + .08).toFixed(2))); setAutoFit(false); }}
                  className="rounded-full p-1 text-gray-600 hover:bg-gray-100"
                  title="Phóng to"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </main>

        {/* ----------------------------------------------------------------- */}
        {/* VÙNG 3: BẢNG TÙY CHỈNH THÔNG MINH BÊN PHẢI (SMART CONTEXT PANEL)    */}
        {/* ----------------------------------------------------------------- */}
        <EditorPanel id="editor-inspector-panel" title="Thuộc tính và cài đặt" side="right" compact={compact} open={activePanel === 'inspector'} onDismiss={() => setActivePanel(null)} className="editor-inspector-panel flex h-full w-[345px] shrink-0 flex-col border-l border-gray-200 bg-white">
          {/* Chuyển đổi giữa Tùy chỉnh mục đang chọn & Cài đặt đường dẫn/trang */}
          <div className="editor-inspector-tabs grid grid-cols-2 border-b border-gray-200 bg-[#fcfafa] p-1.5 text-xs font-bold" role="group" aria-label="Chọn bảng thuộc tính">
            <button
              type="button"
              aria-pressed={rightTab === 'node'}
              onClick={() => setRightTab('node')}
              className={`rounded-xl py-2 transition ${
                rightTab === 'node'
                  ? 'bg-white text-[#e11d48] shadow-2xs ring-1 ring-rose-100'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Type size={15} aria-hidden="true" />Mục đang chọn
            </button>
            <button
              type="button"
              aria-pressed={rightTab === 'page'}
              onClick={() => setRightTab('page')}
              className={`rounded-xl py-2 transition ${
                rightTab === 'page'
                  ? 'bg-white text-[#e11d48] shadow-2xs ring-1 ring-rose-100'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Sliders size={15} aria-hidden="true" />Cài đặt & Link
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {rightTab === 'node' ? (
              !selectedNodeMeta ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-rose-50/50 p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#e11d48]" />
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#e11d48]">
                        Kiểm tra trước khi xuất bản
                      </h3>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
                      Chạm vào một mục bất kỳ trên thiệp để sửa trực tiếp, hoặc hoàn thiện các thông tin quan trọng dưới đây:
                    </p>
                  </div>

                  {(() => {
                    const shared = page.settings.sharedData || createDefaultSharedData();
                    const hasNames = Boolean(shared.groomName?.trim() && shared.brideName?.trim());
                    const hasDate = Boolean(shared.weddingDate?.trim());
                    const hasVenue = Boolean(shared.venueAddress?.trim() || shared.venueName?.trim());
                    const hasMap = Boolean(shared.mapUrl?.trim() || page.settings.mapUrl?.trim());
                    const firstPhoto = nodes.find((n) => n.type === 'photo');
                    const hasCover = Boolean(
                      firstPhoto &&
                        (page.designState[firstPhoto.nodeId]?.imageUrl || firstPhoto.defaultImageUrl)
                    );
                    const hasQr = page.settings.qrBankAccounts?.some(
                      (a) => a.accountNumber?.trim() || a.qrImageUrl
                    );

                    const checklist = [
                      {
                        title: 'Tên Cô Dâu & Chú Rể',
                        desc: hasNames
                          ? `${shared.groomName} & ${shared.brideName}`
                          : 'Chưa điền tên cô dâu / chú rể',
                        completed: hasNames,
                        action: () => setLeftTab('quick'),
                        actionLabel: 'Điền tên',
                      },
                      {
                        title: 'Ngày cưới & Giờ tổ chức',
                        desc: hasDate
                          ? `${shared.weddingDate} (${shared.ceremonyTime || '10:30'})`
                          : 'Chưa chọn ngày cưới',
                        completed: hasDate,
                        action: () => setLeftTab('calendar_events'),
                        actionLabel: 'Chọn ngày',
                      },
                      {
                        title: 'Địa điểm tổ chức tiệc',
                        desc: hasVenue
                          ? shared.venueName || shared.venueAddress
                          : 'Chưa nhập địa chỉ tiệc',
                        completed: hasVenue,
                        action: () => setLeftTab('calendar_events'),
                        actionLabel: 'Thêm địa điểm',
                      },
                      {
                        title: 'Bản đồ Google Maps',
                        desc: hasMap ? 'Đã gắn link chỉ đường' : 'Chưa có link bản đồ',
                        completed: hasMap,
                        action: () => setLeftTab('calendar_events'),
                        actionLabel: 'Gắn link',
                      },
                      {
                        title: 'Ảnh cưới trên thiệp',
                        desc: hasCover ? 'Đã thay ảnh bìa cưới' : 'Đang dùng ảnh mẫu của thiệp',
                        completed: hasCover,
                        action: () => setLeftTab('photos'),
                        actionLabel: 'Đổi ảnh',
                      },
                      {
                        title: 'Hộp mừng cưới QR',
                        desc: hasQr ? 'Đã có thông tin STK/QR' : 'Chưa nhập STK mừng cưới',
                        completed: hasQr,
                        action: () => setLeftTab('qrgift'),
                        actionLabel: 'Cài đặt QR',
                      },
                    ];

                    const completedCount = checklist.filter((c) => c.completed).length;

                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                          <span>Các mục đã có thông tin</span>
                          <span className="text-[#e11d48]">
                            {completedCount}/{checklist.length} mục
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-gray-600">Các mục này đã có dữ liệu, chưa phải xác nhận nội dung chính xác. Hãy đối chiếu tên, ngày lễ và địa điểm với bản xem trước trước khi xuất bản.</p>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            style={{ width: `${(completedCount / checklist.length) * 100}%` }}
                            className="h-full bg-gradient-to-r from-[#e11d48] to-[#ff007a] transition-all duration-300"
                          />
                        </div>

                        <div className="space-y-2 pt-1">
                          {checklist.map((item, i) => (
                            <div
                              key={i}
                              className={`flex items-center justify-between rounded-xl border p-2.5 transition ${
                                item.completed
                                  ? 'border-emerald-100 bg-emerald-50/40'
                                  : 'border-amber-100 bg-amber-50/40'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0 pr-2">
                                {item.completed ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                ) : (
                                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                                )}
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-gray-800">
                                    {item.title}
                                  </p>
                                  <p className="truncate text-[10px] text-gray-500">
                                    {item.desc}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={item.action}
                                className="shrink-0 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-[#e11d48] shadow-2xs hover:bg-rose-50 ring-1 ring-gray-200"
                              >
                                {item.actionLabel} →
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 space-y-2">
                          <button
                            type="button"
                            onClick={handlePublish}
                            disabled={isSaving}
                            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#ff007a] py-3 text-xs font-bold text-white shadow-md transition hover:brightness-105"
                          >
                            <Share2 className="h-4 w-4" />
                            <span>Xuất bản & Lấy đường dẫn chia sẻ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsPreviewMotionDemoPlaying(true);
                              setIsPreviewLoading(true);
                              setPreviewSessionId((s) => s + 1);
                              setShowPreviewModal(true);
                            }}
                            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-98"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>🎬 Xem Video Demo (Chuyển động & Nhạc)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsPreviewMotionDemoPlaying(false);
                              setIsPreviewLoading(true);
                              setPreviewSessionId((s) => s + 1);
                              setShowPreviewModal(true);
                            }}
                            className="flex w-full items-center justify-center gap-1 rounded-2xl border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#e11d48]" />
                            <span>Xem trước giao diện như khách mời</span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Tiêu đề thân thiện của mục đang chọn */}
                  <div className="flex items-center justify-between rounded-2xl border border-rose-100 bg-rose-50/40 px-3.5 py-2.5">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-[#e11d48]">
                        {selectedNodeMeta.type === 'text' ? (
                          <>
                            <Type className="h-3.5 w-3.5" />
                            <span>Đang sửa dòng chữ</span>
                          </>
                        ) : selectedNodeMeta.type === 'photo' ? (
                          <>
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>Đang sửa khung ảnh cưới</span>
                          </>
                        ) : selectedNodeMeta.type === 'calendar' ? (
                          <>
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Đang sửa Lịch cưới & Ngày trái tim</span>
                          </>
                        ) : selectedNodeMeta.type === 'map' ? (
                          <>
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Đang sửa Bản đồ Google Maps</span>
                          </>
                        ) : selectedNodeMeta.type === 'qrgift' ? (
                          <>
                            <Gift className="h-3.5 w-3.5" />
                            <span>Đang sửa Hộp quà QR Cô Dâu Chú Rể</span>
                          </>
                        ) : (
                          <span>Thành phần trên thiệp</span>
                        )}
                      </span>
                      <p className="mt-0.5 truncate max-w-[180px] text-[11px] text-gray-500">
                        {selectedNodeMeta.label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleResetNode(selectedNodeMeta.nodeId)}
                      className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gray-600 shadow-2xs transition hover:border-rose-200 hover:text-[#e11d48]"
                      title="Khôi phục mục này về mặc định ban đầu của mẫu"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Khôi phục gốc</span>
                    </button>
                  </div>

                  {/* ========================================================= */}
                  {/* A. BẢNG ĐIỀU KHIỂN DÀNH CHO DÒNG CHỮ (TEXT INSPECTOR)     */}
                  {/* ========================================================= */}
                  {selectedNodeMeta.type === 'text' && (
                    <>
                      {/* Huy hiệu hiển thị liên kết tự động đồng bộ (Binding Engine Status) */}
                      {selectedNodeMeta.fieldBinding && (
                        <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-blue-800">
                            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                            <span>
                              Đang tự đồng bộ từ:{' '}
                              {selectedNodeMeta.fieldBinding === 'groomName'
                                ? 'Tên Chú Rể'
                                : selectedNodeMeta.fieldBinding === 'brideName'
                                ? 'Tên Cô Dâu'
                                : selectedNodeMeta.fieldBinding === 'weddingDate'
                                ? 'Ngày cưới'
                                : selectedNodeMeta.fieldBinding === 'dayOfWeek'
                                ? 'Thứ trong tuần'
                                : selectedNodeMeta.fieldBinding === 'ceremonyTime'
                                ? 'Giờ đón khách'
                                : selectedNodeMeta.fieldBinding === 'receptionTime'
                                ? 'Giờ khai tiệc'
                                : selectedNodeMeta.fieldBinding === 'venueName'
                                ? 'Tên địa điểm'
                                : selectedNodeMeta.fieldBinding === 'venueAddress'
                                ? 'Địa chỉ'
                                : selectedNodeMeta.fieldBinding}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setLeftTab(
                                selectedNodeMeta.fieldBinding === 'groomName' ||
                                  selectedNodeMeta.fieldBinding === 'brideName'
                                  ? 'quick'
                                  : 'calendar_events'
                              )
                            }
                            className="text-[10px] font-bold text-[#e11d48] hover:underline"
                          >
                            Đổi tại nguồn →
                          </button>
                        </div>
                      )}

                      {/* 1. Ô nhập nội dung văn bản + Gợi ý lời chúc 1 chạm */}
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-gray-800">
                            Nội dung chữ trên thiệp
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowSuggestions((s) => !s)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#e11d48] hover:underline"
                          >
                            <Wand2 className="h-3 w-3" />
                            <span>{showSuggestions ? 'Ẩn gợi ý' : 'Gợi ý câu chúc hay'}</span>
                          </button>
                        </div>

                        <textarea
                          rows={3}
                          aria-label={`Nội dung chữ trên thiệp: ${selectedNodeMeta.label}`}
                          value={
                            selectedOverride?.text !== undefined
                              ? selectedOverride.text
                              : selectedNodeMeta.defaultText || ''
                          }
                          onChange={(e) =>
                            updateNodeOverride(selectedNodeMeta.nodeId, {
                              type: 'text',
                              text: e.target.value,
                            })
                          }
                          placeholder="Nhập nội dung chữ tại đây..."
                          className="mt-1.5 w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-medium text-gray-900 shadow-inner transition focus:border-[#e11d48] focus:bg-white focus:outline-none"
                        />

                        {/* Ngăn gợi ý câu chúc lãng mạn (Khối 4 Visual Storyteller) */}
                        {showSuggestions && (
                          <div className="mt-2 space-y-1.5 rounded-2xl border border-rose-100 bg-rose-50/40 p-2.5">
                            <p className="text-[10px] font-bold uppercase text-[#e11d48]">
                              Bấm để chèn nhanh câu mẫu:
                            </p>
                            {ROMANTIC_TEXT_SUGGESTIONS.map((item) => (
                              <button
                                key={item.category}
                                type="button"
                                onClick={() => {
                                  updateNodeOverride(selectedNodeMeta.nodeId, {
                                    type: 'text',
                                    text: item.text,
                                  });
                                  triggerToast(`Đã áp dụng mẫu: ${item.category}`);
                                }}
                                className="block w-full rounded-xl border border-white bg-white/90 p-2 text-left text-[11px] text-gray-700 shadow-2xs transition hover:border-[#e11d48] hover:bg-white"
                              >
                                <span className="font-bold text-[#e11d48]">{item.category}: </span>
                                <span>{item.text}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 2. Chọn Phông chữ có hiển thị mẫu trực quan */}
                      <div>
                        <label htmlFor="editor-selected-font" className="block text-xs font-bold text-gray-800">
                          Kiểu chữ nghệ thuật (Font)
                        </label>
                        <select
                          id="editor-selected-font"
                          value={selectedOverride?.fontFamily || ''}
                          onChange={(e) =>
                            updateNodeOverride(selectedNodeMeta.nodeId, {
                              type: 'text',
                              fontFamily: e.target.value || selectedNodeMeta.defaultFontFamily,
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs focus:border-[#e11d48] focus:outline-none"
                        >
                          {WEDDING_FONTS.map((f) => (
                            <option
                              key={f.label}
                              value={f.value}
                              style={{ fontFamily: f.value || 'inherit' }}
                            >
                              {f.label} — {f.sample}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 3. Thanh trượt Cỡ chữ (Slider + nút A- / A+ cực dễ dùng) */}
                      <div className="rounded-2xl border border-gray-200/80 bg-gray-50/60 p-3">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-gray-800">Cỡ chữ</label>
                          <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-[#e11d48] shadow-2xs">
                            {parseInt(
                              selectedOverride?.fontSize ||
                                selectedNodeMeta.defaultFontSize ||
                                '16',
                              10
                            )}{' '}
                            px
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const cur = parseInt(
                                selectedOverride?.fontSize ||
                                  selectedNodeMeta.defaultFontSize ||
                                  '16',
                                10
                              );
                              updateNodeOverride(selectedNodeMeta.nodeId, {
                                type: 'text',
                                fontSize: `${Math.max(8, cur - 1)}px`,
                              });
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-xs font-bold hover:bg-gray-100"
                            title="Giảm cỡ chữ"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>

                          <input
                            type="range"
                            aria-label="Cỡ chữ, đơn vị pixel"
                            min={8}
                            max={96}
                            value={parseInt(
                              selectedOverride?.fontSize ||
                                selectedNodeMeta.defaultFontSize ||
                                '16',
                              10
                            )}
                            onChange={(e) =>
                              updateNodeOverride(selectedNodeMeta.nodeId, {
                                type: 'text',
                                fontSize: `${e.target.value}px`,
                              })
                            }
                            className="h-1.5 flex-1 cursor-pointer accent-[#e11d48]"
                          />

                          <button
                            type="button"
                            onClick={() => {
                              const cur = parseInt(
                                selectedOverride?.fontSize ||
                                  selectedNodeMeta.defaultFontSize ||
                                  '16',
                                10
                              );
                              updateNodeOverride(selectedNodeMeta.nodeId, {
                                type: 'text',
                                fontSize: `${Math.min(120, cur + 1)}px`,
                              });
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-xs font-bold hover:bg-gray-100"
                            title="Tăng cỡ chữ"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* 4. Căn lề & Độ đậm chữ */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-bold text-gray-800">
                            Căn lề chữ
                          </label>
                          <div className="mt-1 grid grid-cols-3 gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
                            {(
                              [
                                { align: 'left', icon: AlignLeft, title: 'Căn trái' },
                                { align: 'center', icon: AlignCenter, title: 'Căn giữa' },
                                { align: 'right', icon: AlignRight, title: 'Căn phải' },
                              ] as const
                            ).map((item) => {
                              const IconC = item.icon;
                              const currentAlign =
                                selectedOverride?.textAlign ||
                                selectedNodeMeta.defaultTextAlign ||
                                'center';
                              return (
                                <button
                                  key={item.align}
                                  type="button"
                                  title={item.title}
                                  onClick={() =>
                                    updateNodeOverride(selectedNodeMeta.nodeId, {
                                      type: 'text',
                                      textAlign: item.align,
                                    })
                                  }
                                  className={`flex items-center justify-center rounded-lg py-1.5 transition ${
                                    currentAlign === item.align
                                      ? 'bg-[#e11d48] text-white shadow-2xs'
                                      : 'text-gray-600 hover:bg-white'
                                  }`}
                                >
                                  <IconC className="h-3.5 w-3.5" />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-800">
                            Độ đậm nét
                          </label>
                          <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1 text-xs font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'text',
                                  fontWeight: '400',
                                })
                              }
                              className={`rounded-lg py-1 ${
                                (selectedOverride?.fontWeight ||
                                  selectedNodeMeta.defaultFontWeight) !== '700'
                                  ? 'bg-white text-gray-900 shadow-2xs'
                                  : 'text-gray-500'
                              }`}
                            >
                              Thường
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'text',
                                  fontWeight: '700',
                                })
                              }
                              className={`rounded-lg py-1 font-bold ${
                                (selectedOverride?.fontWeight ||
                                  selectedNodeMeta.defaultFontWeight) === '700'
                                  ? 'bg-[#e11d48] text-white shadow-2xs'
                                  : 'text-gray-600'
                              }`}
                            >
                              In đậm
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 5. Bảng màu cưới tinh tuyển */}
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                          <Palette className="h-3.5 w-3.5 text-[#e11d48]" />
                          <span>Màu sắc chữ</span>
                        </label>
                        <div className="mt-2 flex items-center gap-2.5">
                          <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100">
                            <input
                              type="color"
                              aria-label="Màu sắc chữ"
                              value={
                                selectedOverride?.color ||
                                selectedNodeMeta.defaultColor ||
                                '#1f2937'
                              }
                              onChange={(e) =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'text',
                                  color: e.target.value,
                                })
                              }
                              className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent"
                            />
                            <span>Tự chọn</span>
                          </label>

                          <div className="flex flex-wrap gap-1.5">
                            {WEDDING_COLOR_PALETTE.map((c) => (
                              <button
                                key={c.hex}
                                type="button"
                                title={c.name}
                                onClick={() =>
                                  updateNodeOverride(selectedNodeMeta.nodeId, {
                                    type: 'text',
                                    color: c.hex,
                                  })
                                }
                                style={{ backgroundColor: c.hex }}
                                className="h-6 w-6 rounded-full border border-gray-300 shadow-2xs transition hover:scale-115"
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 6. Gắn link Google Maps & Mở bản đồ (Dành cho Địa chỉ tiệc cưới / Nút Chỉ đường) */}
                      <div className="space-y-2 rounded-2xl border border-rose-100 bg-rose-50/40 p-3">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                            <MapPin className="h-3.5 w-3.5 text-[#e11d48]" />
                            <span>Gắn link Google Maps chỉ đường</span>
                          </label>
                          <a
                            href={
                              buildGoogleMapsUrls(
                                selectedOverride?.mapUrl || page.settings.mapUrl,
                                selectedOverride?.mapQuery ||
                                  selectedOverride?.text ||
                                  selectedNodeMeta.defaultText ||
                                  page.settings.venueAddress
                              ).openUrl
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-2.5 py-1 text-[10px] font-bold text-white shadow-2xs hover:bg-rose-700"
                          >
                            <span>Mở bản đồ</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <p className="text-[11px] text-gray-500">
                          Khi khách mời bấm vào dòng địa chỉ hoặc nút Chỉ đường này, bản đồ Google Maps sẽ mở ra ngay.
                        </p>
                        <input
                          type="text"
                          aria-label={`Link Google Maps của dòng chữ: ${selectedNodeMeta.label}`}
                          value={selectedOverride?.mapUrl || ''}
                          onChange={(e) => {
                            updateNodeOverride(selectedNodeMeta.nodeId, {
                              type: 'text',
                              mapUrl: e.target.value,
                            });
                            if (e.target.value.trim()) {
                              updatePageSettings({ mapUrl: e.target.value.trim() });
                            }
                          }}
                          placeholder="Dán link Google Maps (VD: https://maps.app.goo.gl/...)"
                          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-[#e11d48] focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  {/* ========================================================= */}
                  {/* A2. BẢNG ĐIỀU KHIỂN DÀNH CHO BẢN ĐỒ GOOGLE MAPS           */}
                  {/* ========================================================= */}
                  {selectedNodeMeta.type === 'map' &&
                    (() => {
                      const mapQueryVal =
                        selectedOverride?.mapQuery || page.settings.venueAddress || '';
                      const mapUrlVal = selectedOverride?.mapUrl || page.settings.mapUrl || '';
                      const { openUrl } = buildGoogleMapsUrls(mapUrlVal, mapQueryVal);

                      return (
                        <div className="space-y-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                              <MapPin className="h-4 w-4 text-[#e11d48]" />
                              <span>Cài đặt Địa chỉ & Bản đồ Google Maps</span>
                            </span>
                          </div>

                          <div>
                            <label htmlFor="editor-selected-map-query" className="block text-[11px] font-semibold text-gray-700">
                              Tên nhà hàng / Địa chỉ hiển thị trên bản đồ nhúng
                            </label>
                            <input
                              type="text"
                              id="editor-selected-map-query"
                              value={mapQueryVal}
                              onChange={(e) => {
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'map',
                                  mapQuery: e.target.value,
                                });
                                updatePageSettings({ venueAddress: e.target.value });
                              }}
                              placeholder="VD: Trống Đồng Palace, 18A Lý Văn Phức, Hà Nội"
                              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label htmlFor="editor-selected-map-url" className="block text-[11px] font-semibold text-gray-700">
                              Link Google Maps chỉ đường (Khi khách bấm mở bản đồ)
                            </label>
                            <input
                              type="text"
                              id="editor-selected-map-url"
                              value={mapUrlVal}
                              onChange={(e) => {
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'map',
                                  mapUrl: e.target.value,
                                });
                                updatePageSettings({ mapUrl: e.target.value });
                              }}
                              placeholder="https://maps.app.goo.gl/... hoặc https://www.google.com/maps/..."
                              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-900 focus:border-[#e11d48] focus:outline-none"
                            />
                          </div>

                          <a
                            href={openUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#e11d48] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700"
                          >
                            <MapPin className="h-4 w-4" />
                            <span>📍 Mở thử bản đồ Google Maps chỉ đường</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      );
                    })()}

                  {/* ========================================================= */}
                  {/* A3. BẢNG ĐIỀU KHIỂN DÀNH CHO HỘP QUÀ MỪNG CƯỚI QR         */}
                  {/* ========================================================= */}
                  {selectedNodeMeta.type === 'qrgift' && (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleOpenGiftModalOnCanvas}
                        className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#ff007a] py-3 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                      >
                        <Gift className="h-4 w-4" />
                        <span>🎁 Nhấp để mở Hộp quà QR trên thiệp</span>
                      </button>

                      {page.settings.qrBankAccounts.map((acc, idx) => {
                        const qrUrl = getBankQrImageUrl(acc);
                        return (
                          <div
                            key={acc.id}
                            className="space-y-2 rounded-2xl border border-rose-100 bg-rose-50/30 p-3"
                          >
                            <span className="inline-block rounded-full bg-[#e11d48] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              {acc.role === 'groom'
                                ? '🤵 Mã QR Chú Rể / Nhà Trai'
                                : '👰 Mã QR Cô Dâu / Nhà Gái'}
                            </span>
                            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-2">
                              <img
                                src={qrUrl}
                                alt={acc.accountHolder}
                                className="h-16 w-16 shrink-0 rounded border border-gray-100 object-contain"
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-[#e11d48] ring-1 ring-rose-200 hover:bg-rose-100 focus-within:ring-2 focus-within:ring-rose-700 focus-within:ring-offset-2">
                                  <Upload className="h-3 w-3" />
                                  <span>Tải ảnh QR</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    aria-label={`Tải ảnh QR tài khoản ${idx + 1} trong mục đang chọn`}
                                    onChange={(e) => handleBankQrFileUpload(idx, e)}
                                    className="sr-only"
                                  />
                                </label>
                                <p className="text-[10px] text-gray-500">
                                  Hoặc điền STK bên dưới để tạo mã VietQR tự động
                                </p>
                              </div>
                            </div>
                            <input
                              type="text"
                              aria-label={`Tên ngân hàng tài khoản ${idx + 1} trong mục đang chọn`}
                              value={acc.bankName}
                              onChange={(e) => {
                                const list = [...page.settings.qrBankAccounts];
                                list[idx] = { ...acc, bankName: e.target.value };
                                updatePageSettings({ qrBankAccounts: list });
                              }}
                              placeholder="Tên ngân hàng (VD: Vietcombank, MB)"
                              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              aria-label={`Số tài khoản ngân hàng ${idx + 1} trong mục đang chọn`}
                              value={acc.accountNumber}
                              onChange={(e) => {
                                const list = [...page.settings.qrBankAccounts];
                                list[idx] = { ...acc, accountNumber: e.target.value };
                                updatePageSettings({ qrBankAccounts: list });
                              }}
                              placeholder="Số tài khoản"
                              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                            />
                            <input
                              type="text"
                              aria-label={`Họ tên chủ tài khoản ${idx + 1} trong mục đang chọn`}
                              value={acc.accountHolder}
                              onChange={(e) => {
                                const list = [...page.settings.qrBankAccounts];
                                list[idx] = { ...acc, accountHolder: e.target.value };
                                updatePageSettings({ qrBankAccounts: list });
                              }}
                              placeholder="Họ tên Chủ tài khoản"
                              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold uppercase"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* B. BẢNG ĐIỀU KHIỂN DÀNH CHO KHUNG ẢNH (PHOTO INSPECTOR)   */}
                  {/* ========================================================= */}
                  {selectedNodeMeta.type === 'photo' && (
                    <div className="space-y-4">
                      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 p-2">
                        <img
                          src={
                            selectedOverride?.imageUrl ||
                            selectedNodeMeta.defaultImageUrl ||
                            SAMPLE_STUDIO_PHOTOS[0]
                          }
                          alt="Ảnh đang chọn"
                          className="mx-auto max-h-52 rounded-xl object-contain"
                        />
                      </div>

                      <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#ff007a] py-3 text-xs font-bold text-white shadow-md transition hover:brightness-105 focus-within:ring-2 focus-within:ring-rose-700 focus-within:ring-offset-2">
                        <Upload className="h-4 w-4" />
                        <span>Tải ảnh cưới từ máy tính / điện thoại</span>
                        <input
                          type="file"
                          accept="image/*"
                          aria-label={`Tải ảnh cưới: ${selectedNodeMeta.label}`}
                          onChange={(e) => handlePhotoFileUpload(selectedNodeMeta.nodeId, e)}
                          className="sr-only"
                        />
                      </label>

                      {/* Căn chỉnh góc cắt & Phóng to ảnh trong khung giữ nguyên mask */}
                      <div className="space-y-3 rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5">
                        <p className="text-xs font-bold text-gray-800">
                          Căn chỉnh vị trí ảnh trong khung (Giữ nguyên viền)
                        </p>

                        <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
                          {(
                            [
                              { pos: '50% 0%', label: '⬆️ Dịch lên trên' },
                              { pos: '50% 50%', label: '🎯 Chính giữa' },
                              { pos: '50% 100%', label: '⬇️ Dịch xuống dưới' },
                              { pos: '0% 50%', label: '⬅️ Sang trái' },
                              { pos: '50% 25%', label: '👤 Căn mặt' },
                              { pos: '100% 50%', label: '➡️ Sang phải' },
                            ] as const
                          ).map((item) => {
                            const active =
                              (selectedOverride?.bgPosition || '50% 50%') === item.pos;
                            return (
                              <button
                                key={item.pos}
                                type="button"
                                onClick={() =>
                                  updateNodeOverride(selectedNodeMeta.nodeId, {
                                    type: 'photo',
                                    bgPosition: item.pos,
                                  })
                                }
                                className={`rounded-xl border py-1.5 transition ${
                                  active
                                    ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Căn chỉnh điểm lấy nét chuẩn xác (Normalized Focal Crop) */}
                        <div className="rounded-xl border border-rose-100 bg-white p-2.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-gray-800">
                              🎯 Tinh chỉnh điểm lấy nét (Focal Point)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  crop: { x: 0.5, y: 0.5, zoom: 1 },
                                  bgPosition: '50% 50%',
                                  bgSize: 'cover',
                                })
                              }
                              className="text-[10px] font-semibold text-[#e11d48] hover:underline"
                            >
                              Đặt lại giữa
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-medium text-gray-500">
                              <span>Lấy nét Ngang (Trái ↔ Phải)</span>
                              <span>{Math.round((selectedOverride?.crop?.x ?? 0.5) * 100)}%</span>
                            </div>
                            <input
                              type="range"
                              aria-label="Lấy nét ngang của ảnh"
                              aria-valuetext={`${Math.round((selectedOverride?.crop?.x ?? 0.5) * 100)}%`}
                              min={0}
                              max={1}
                              step={0.02}
                              value={selectedOverride?.crop?.x ?? 0.5}
                              onChange={(e) => {
                                const newX = Number(e.target.value);
                                const curCrop: CineLovePhotoCrop = selectedOverride?.crop || {
                                  x: 0.5,
                                  y: 0.5,
                                  zoom: 1,
                                };
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  crop: { ...curCrop, x: newX },
                                });
                              }}
                              className="h-1.5 w-full cursor-pointer accent-[#e11d48]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-medium text-gray-500">
                              <span>Lấy nét Dọc (Trên ↕ Dưới)</span>
                              <span>{Math.round((selectedOverride?.crop?.y ?? 0.5) * 100)}%</span>
                            </div>
                            <input
                              type="range"
                              aria-label="Lấy nét dọc của ảnh"
                              aria-valuetext={`${Math.round((selectedOverride?.crop?.y ?? 0.5) * 100)}%`}
                              min={0}
                              max={1}
                              step={0.02}
                              value={selectedOverride?.crop?.y ?? 0.5}
                              onChange={(e) => {
                                const newY = Number(e.target.value);
                                const curCrop: CineLovePhotoCrop = selectedOverride?.crop || {
                                  x: 0.5,
                                  y: 0.5,
                                  zoom: 1,
                                };
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  crop: { ...curCrop, y: newY },
                                });
                              }}
                              className="h-1.5 w-full cursor-pointer accent-[#e11d48]"
                            />
                          </div>
                        </div>

                        {/* Thanh trượt phóng to ảnh trong khung */}
                        <div className="pt-1">
                          <div className="flex justify-between text-[11px] font-semibold text-gray-600">
                            <span>Độ phóng ảnh trong khung</span>
                            <span>
                              {selectedOverride?.bgSize === 'cover' || !selectedOverride?.bgSize
                                ? 'Vừa khít khung (100%)'
                                : selectedOverride.bgSize}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <input
                              type="range"
                              aria-label="Độ phóng ảnh trong khung"
                              aria-valuetext={`${currentZoomScale}%`}
                              min={100}
                              max={180}
                              step={5}
                              value={currentZoomScale}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  bgSize: val <= 100 ? 'cover' : `${val}%`,
                                });
                              }}
                              className="h-1.5 flex-1 cursor-pointer accent-[#e11d48]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  bgSize: 'cover',
                                  bgPosition: '50% 50%',
                                })
                              }
                              className="rounded-lg border border-gray-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-100"
                            >
                              Chuẩn
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="editor-selected-image-url" className="block text-xs font-bold text-gray-700">
                          Hoặc dán đường dẫn ảnh (URL)
                        </label>
                        <input
                          type="text"
                          id="editor-selected-image-url"
                          placeholder="https://..."
                          value={selectedOverride?.imageUrl || ''}
                          onChange={(e) =>
                            updateNodeOverride(selectedNodeMeta.nodeId, {
                              type: 'photo',
                              imageUrl: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-1.5 text-xs"
                        />
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-bold text-gray-700">
                          Kho ảnh mẫu Studio gợi ý (Bấm để thử)
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {SAMPLE_STUDIO_PHOTOS.map((url, i) => (
                            <button
                              key={url}
                              type="button"
                              onClick={() => {
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  type: 'photo',
                                  imageUrl: url,
                                });
                                triggerToast(`Đã chọn ảnh mẫu Studio #${i + 1}`);
                              }}
                              className="overflow-hidden rounded-xl border border-gray-200 transition hover:scale-105 hover:border-[#e11d48]"
                            >
                              <img
                                src={url}
                                alt={`Studio ${i + 1}`}
                                className="h-14 w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* B2. BẢNG ĐIỀU KHIỂN DÀNH CHO LỊCH CƯỚI (CALENDAR INSPECTOR) */}
                  {/* ========================================================= */}
                  {selectedNodeMeta.type === 'calendar' &&
                    (() => {
                      const activeMonth =
                        selectedOverride?.calendarMonth ??
                        selectedNodeMeta.defaultCalendarMonth ??
                        12;
                      const activeYear =
                        selectedOverride?.calendarYear ??
                        selectedNodeMeta.defaultCalendarYear ??
                        2025;
                      const activeDays =
                        selectedOverride?.calendarDays ??
                        selectedNodeMeta.defaultCalendarDays ?? [25];
                      const daysInMonth = new Date(activeYear, activeMonth, 0).getDate();

                      const toggleDaySelection = (dayNum: number, multiSelect: boolean) => {
                        let nextDays: number[];
                        if (multiSelect) {
                          nextDays = activeDays.includes(dayNum)
                            ? activeDays.filter((d) => d !== dayNum)
                            : [...activeDays, dayNum].sort((a, b) => a - b);
                          if (nextDays.length === 0) nextDays = [dayNum];
                        } else {
                          nextDays = [dayNum];
                        }
                        updateNodeOverride(selectedNodeMeta.nodeId, {
                          type: 'calendar',
                          calendarMonth: activeMonth,
                          calendarYear: activeYear,
                          calendarDays: nextDays,
                        });
                      };

                      return (
                        <div className="space-y-4">
                          <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-3.5 space-y-3">
                            <p className="text-xs font-bold text-gray-800">
                              1. Chọn Tháng & Năm của tờ lịch
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label htmlFor="editor-selected-calendar-month" className="block text-[11px] font-semibold text-gray-600">
                                  Tháng cưới
                                </label>
                                <select
                                  id="editor-selected-calendar-month"
                                  value={activeMonth}
                                  onChange={(e) =>
                                    updateNodeOverride(selectedNodeMeta.nodeId, {
                                      type: 'calendar',
                                      calendarMonth: Number(e.target.value),
                                      calendarYear: activeYear,
                                      calendarDays: activeDays,
                                    })
                                  }
                                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800"
                                >
                                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                    <option key={m} value={m}>
                                      Tháng {m}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label htmlFor="editor-selected-calendar-year" className="block text-[11px] font-semibold text-gray-600">
                                  Năm cưới
                                </label>
                                <input
                                  type="number"
                                  id="editor-selected-calendar-year"
                                  min={2024}
                                  max={2035}
                                  value={activeYear}
                                  onChange={(e) =>
                                    updateNodeOverride(selectedNodeMeta.nodeId, {
                                      type: 'calendar',
                                      calendarMonth: activeMonth,
                                      calendarYear: Number(e.target.value) || 2026,
                                      calendarDays: activeDays,
                                    })
                                  }
                                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold text-gray-800">
                                2. Chọn Ngày cưới gắn Trái Tim ❤️
                              </p>
                              <span className="text-[11px] font-bold text-[#e11d48]">
                                Ngày {activeDays.join(', ')}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-gray-500">
                              Bấm vào ngày để chuyển trái tim (Giữ phím Shift nếu muốn đánh dấu 2 ngày liên tiếp)
                            </p>

                            <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
                              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                                const isHeart = activeDays.includes(d);
                                return (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={(e) => toggleDaySelection(d, e.shiftKey)}
                                    className={`flex h-9 w-full flex-col items-center justify-center rounded-xl border text-xs font-bold transition ${
                                      isHeart
                                        ? 'border-[#e11d48] bg-[#e11d48] text-white shadow-xs scale-105'
                                        : 'border-gray-200 bg-gray-50/70 text-gray-700 hover:border-rose-300 hover:bg-rose-50'
                                    }`}
                                  >
                                    <span>{d}</span>
                                    {isHeart && <span className="text-[8px] leading-none">❤️</span>}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                              <Palette className="h-3.5 w-3.5 text-[#e11d48]" />
                              <span>Màu chữ số trên Lịch</span>
                            </label>
                            <div className="mt-2 flex items-center gap-2">
                              <input
                                type="color"
                                aria-label="Màu chữ số trên lịch"
                                value={
                                  selectedOverride?.color ||
                                  selectedNodeMeta.defaultColor ||
                                  '#000000'
                                }
                                onChange={(e) =>
                                  updateNodeOverride(selectedNodeMeta.nodeId, {
                                    type: 'calendar',
                                    color: e.target.value,
                                  })
                                }
                                className="h-7 w-9 cursor-pointer rounded border border-gray-200"
                              />
                              <div className="flex flex-wrap gap-1.5">
                                {WEDDING_COLOR_PALETTE.map((c) => (
                                  <button
                                    key={c.hex}
                                    type="button"
                                    title={c.name}
                                    onClick={() =>
                                      updateNodeOverride(selectedNodeMeta.nodeId, {
                                        type: 'calendar',
                                        color: c.hex,
                                      })
                                    }
                                    style={{ backgroundColor: c.hex }}
                                    className="h-5 w-5 rounded-full border border-gray-300 shadow-2xs transition hover:scale-110"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  {/* ========================================================= */}
                  {/* C. TÙY CHỈNH VỊ TRÍ & TỌA ĐỘ NÂNG CAO (GỌN GÀNG, ĐẦY ĐỦ) */}
                  {/* ========================================================= */}
                  <div className="border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedCoords((v) => !v)}
                      className="flex w-full items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sliders className="h-3.5 w-3.5 text-[#e11d48]" />
                        <span>Tùy chỉnh vị trí & kích thước nâng cao</span>
                      </span>
                      {showAdvancedCoords ? (
                        <ChevronUp className="h-4 w-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-500" />
                      )}
                    </button>

                    {showAdvancedCoords && (
                      <div className="mt-2.5 space-y-3 rounded-2xl border border-gray-200 bg-gray-50/50 p-3">
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label htmlFor="editor-selected-position-x" className="block text-[10px] font-semibold text-gray-500">
                              Ngang X (px)
                            </label>
                            <input
                              type="number"
                              id="editor-selected-position-x"
                              value={
                                selectedOverride?.left !== undefined
                                  ? selectedOverride.left
                                  : selectedNodeMeta.left
                              }
                              onChange={(e) =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  left: Number(e.target.value),
                                })
                              }
                              className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label htmlFor="editor-selected-position-y" className="block text-[10px] font-semibold text-gray-500">
                              Dọc Y (px)
                            </label>
                            <input
                              type="number"
                              id="editor-selected-position-y"
                              value={
                                selectedOverride?.top !== undefined
                                  ? selectedOverride.top
                                  : selectedNodeMeta.top
                              }
                              onChange={(e) =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  top: Number(e.target.value),
                                })
                              }
                              className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label htmlFor="editor-selected-width" className="block text-[10px] font-semibold text-gray-500">
                              Rộng W (px)
                            </label>
                            <input
                              type="number"
                              id="editor-selected-width"
                              value={
                                selectedOverride?.width !== undefined
                                  ? selectedOverride.width
                                  : selectedNodeMeta.width
                              }
                              onChange={(e) =>
                                updateNodeOverride(selectedNodeMeta.nodeId, {
                                  width: Number(e.target.value),
                                })
                              }
                              className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] font-semibold text-gray-500">
                            <span>Độ rõ nét (Opacity)</span>
                            <span>
                              {Math.round(
                                (selectedOverride?.opacity !== undefined
                                  ? selectedOverride.opacity
                                  : 1) * 100
                              )}
                              %
                            </span>
                          </div>
                          <input
                            type="range"
                            aria-label="Độ trong suốt của mục đang chọn"
                            aria-valuetext={`${Math.round((selectedOverride?.opacity ?? 1) * 100)}%`}
                            min={0.1}
                            max={1}
                            step={0.05}
                            value={
                              selectedOverride?.opacity !== undefined
                                ? selectedOverride.opacity
                                : 1
                            }
                            onChange={(e) =>
                              updateNodeOverride(selectedNodeMeta.nodeId, {
                                opacity: Number(e.target.value),
                              })
                            }
                            className="mt-1 h-1.5 w-full cursor-pointer accent-[#e11d48]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            ) : (
              /* TAB PHẢI 2: CÀI ĐẶT TRANG & ĐƯỜNG DẪN CHIA SẺ */
              <div className="space-y-4">
                <div>
                  <label htmlFor="editor-page-name" className="block text-xs font-bold text-gray-800">
                    Tên trang thiệp cưới
                  </label>
                  <input
                    type="text"
                    id="editor-page-name"
                    value={page.settings.pageName}
                    onChange={(e) => updatePageSettings({ pageName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label htmlFor="editor-page-slug" className="block text-xs font-bold text-gray-800">
                    Đường dẫn gửi khách mời (Custom Link)
                  </label>
                  <div className="mt-1 flex items-center rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs">
                    <span className="text-gray-400">/thiep/</span>
                    <input
                      type="text"
                      id="editor-page-slug"
                      value={page.settings.customSlug}
                      onChange={(e) =>
                        updatePageSettings({
                          customSlug: e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-_]/g, '-'),
                        })
                      }
                      className="min-w-0 flex-1 bg-transparent font-bold text-[#e11d48] focus:outline-none"
                    />
                  </div>
                  {slugChangeWarning && (
                    <p className="mt-1.5 rounded-xl bg-amber-50 p-2.5 text-[11px] font-medium text-amber-800">
                      ⚠️ Lưu ý: Đổi đường dẫn sau khi đã xuất bản sẽ làm các link/QR cũ đã gửi cho khách trước đó không còn truy cập được.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="editor-page-status" className="block text-xs font-bold text-gray-800">
                    Trạng thái hiển thị
                  </label>
                  <select
                    id="editor-page-status"
                    value={page.settings.status}
                    disabled={isSaving}
                    onChange={(e) => {
                      if (e.target.value === 'published') void handlePublish();
                      else updatePageSettings({ status: e.target.value as CineLovePageSettings['status'] });
                    }}
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="draft">Bản nháp (Chỉ mình tôi chỉnh sửa)</option>
                    <option value="published">Đã xuất bản (Sẵn sàng đón khách)</option>
                    <option value="expired">Tạm khóa (Ngừng hiển thị)</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-600">Xuất bản chỉ hoàn tất khi máy chủ xác nhận. Nếu lưu lỗi, thiệp vẫn được giữ ở bản nháp.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-800">
                    Trải nghiệm khi khách bấm vào link thiệp
                  </label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updatePageSettings({ openingEffect: 'envelope' })}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                        page.settings.openingEffect === 'envelope'
                          ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      ✉️ Bấm mở phong bì
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePageSettings({ openingEffect: 'direct' })}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                        page.settings.openingEffect === 'direct'
                          ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      📖 Mở thẳng ruột thiệp
                    </button>
                  </div>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <label className="block text-xs font-bold text-gray-800">
                    Hiệu ứng hạt rơi lãng mạn trên màn hình
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'hearts', label: '💕 Tim hồng rơi' },
                        { id: 'petals', label: '🌸 Cánh hoa đào' },
                        { id: 'sparkles', label: '✨ Ánh sao lấp lánh' },
                        { id: 'none', label: '🚫 Tắt hiệu ứng' },
                      ] as const
                    ).map((eff) => (
                      <button
                        key={eff.id}
                        type="button"
                        onClick={() => updatePageSettings({ snowflakeEffect: eff.id })}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          page.settings.snowflakeEffect === eff.id
                            ? 'border-[#e11d48] bg-rose-50 text-[#e11d48]'
                            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {eff.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <label htmlFor="editor-page-animation-preset" className="block text-xs font-bold text-gray-800">
                    🎬 Phong cách chuyển động & Animation
                  </label>
                  <select
                    id="editor-page-animation-preset"
                    aria-label="Phong cách chuyển động và animation của trang"
                    value={page.settings.animationPreset || 'default'}
                    onChange={(e) =>
                      updatePageSettings({
                        animationPreset: e.target.value as CineLoveAnimationPreset,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:border-[#e11d48] focus:outline-none"
                  >
                    <option value="default">Mặc định thiết kế gốc của mẫu</option>
                    <option value="fade_soft">Mờ dần dịu nhẹ (Fade in)</option>
                    <option value="romantic_float">Lơ lửng lãng mạn (Floating)</option>
                    <option value="cinematic_zoom">Phóng to điện ảnh (Cinematic Zoom)</option>
                    <option value="none">Tối giản (Tắt hiệu ứng chuyển động)</option>
                  </select>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewMotionDemoPlaying(true);
                      setIsPreviewLoading(true);
                      setPreviewSessionId((s) => s + 1);
                      setShowPreviewModal(true);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-98"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>🎬 Xem Video Demo toàn màn hình</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3.5 text-xs space-y-1.5">
                  <p className="font-bold text-gray-800">Thông tin đồng bộ & bảo vệ dữ liệu</p>
                  <p className="text-gray-600">Mã định danh trang: {page.pageId}</p>
                  <p className="text-gray-600">Phiên bản đang sửa: #{page.localRevision}</p>
                  <p className="text-gray-600">Phiên bản đã đồng bộ: #{page.syncedRevision}</p>
                  <p className="text-gray-600">
                    Phiên bản công khai:{' '}
                    {page.publishedRevision ? `#${page.publishedRevision}` : 'Chưa xuất bản'}
                  </p>
                </div>

                <Link
                  to="/pages"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-800 transition hover:bg-gray-50"
                >
                  <FolderKanban className="h-4 w-4 text-[#e11d48]" />
                  <span>Quản lý tất cả thiệp của tôi (/pages)</span>
                </Link>
              </div>
            )}
          </div>
        </EditorPanel>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: XEM TRƯỚC (PREVIEW) KÈM CHUYỂN ĐỔI THIẾT BỊ & TÁI KHỞI ĐỘNG  */}
      {/* ===================================================================== */}
      {showPreviewModal && (
        <EditorModal name="Xem trước thiệp" onDismiss={() => setShowPreviewModal(false)} className="editor-preview-modal">
          <div className="editor-preview-toolbar flex items-center justify-between border-b border-white/15 bg-black/60 px-5 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold">{page.settings.pageName}</span>
              {hasUnsavedChanges ? (
                <span className="rounded-full bg-amber-500/90 px-3 py-0.5 text-xs font-semibold text-white">
                  Bản nháp trên thiết bị (Rev #{page.localRevision})
                </span>
              ) : (
                <span className="rounded-full bg-emerald-600/90 px-3 py-0.5 text-xs font-semibold text-white">
                  Bản xem trước đã đồng bộ (Rev #{page.syncedRevision})
                </span>
              )}
            </div>

            {/* Cụm điều khiển: Chuyển Di động / Máy tính & Chạy lại animation từ đầu */}
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-full bg-white/10 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition ${
                    previewDevice === 'mobile' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-300'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Di động</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition ${
                    previewDevice === 'desktop' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-300'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Máy tính</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsPreviewLoading(true);
                  setPreviewSessionId((s) => s + 1);
                  triggerToast('Đang phát lại hiệu ứng mở thiệp & hoạt họa từ đầu...');
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
                title="Tải lại từ đầu để xem hiệu ứng mở phong bì & hoạt cảnh"
              >
                <RefreshCw className="h-3.5 w-3.5 text-rose-400" />
                <span>Chạy lại từ đầu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isPreviewMotionDemoPlaying) {
                    const doc = previewIframeRef.current?.contentDocument;
                    if (doc) stopMotionDemo(doc);
                    setIsPreviewMotionDemoPlaying(false);
                  } else {
                    handleReplayPreviewMotionDemo();
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isPreviewMotionDemoPlaying
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isPreviewMotionDemoPlaying ? 'Dừng Video Demo' : 'Bật Video Demo'}</span>
              </button>

              <a
                href={`/template/${templateId || page.templateCode || 'thiep-cuoi-39'}/preview?layout=feed`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e8436a] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#d6345b] transition"
                title="Xem giao diện chuẩn CineLove Feed Preview (?layout=feed)"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Feed Preview</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  const doc = previewIframeRef.current?.contentDocument;
                  if (doc) stopMotionDemo(doc);
                  setShowPreviewModal(false);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
                <span>Đóng</span>
              </button>
            </div>
          </div>

          <div className="editor-preview-stage flex flex-1 items-center justify-center overflow-hidden p-4">
            <div
              style={{
                width: previewDevice === 'mobile' ? '420px' : '880px',
                height: 'calc(100vh - 120px)',
              }}
              className="editor-preview-frame relative overflow-hidden rounded-[26px] border-4 border-zinc-700 bg-white shadow-2xl transition-all duration-300"
            >
              {isPreviewLoading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/90 text-white backdrop-blur-xs">
                  <div className="relative mb-3 flex items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-400/30 border-t-[#e11d48]" />
                    <Heart className="absolute h-4 w-4 text-[#e11d48] animate-ping" />
                  </div>
                  <p className="font-serif text-sm text-rose-100">Đang chuẩn bị thiệp cưới của hai bạn...</p>
                  <p className="mt-1 text-[11px] text-zinc-400">Đồng bộ hình ảnh & nhạc nền chất lượng cao</p>
                </div>
              )}
              <iframe
                ref={previewIframeRef}
                key={`preview-${previewSessionId}-${page.pageId}`}
                src={page.demoUrl}
                title="Xem trước thiệp"
                style={{
                  opacity: isPreviewLoading ? 0 : 1,
                  transition: 'opacity 0.25s ease',
                }}
                className="h-full w-full border-0"
                onLoad={() => {
                  const doc = previewIframeRef.current?.contentDocument;
                  if (doc) {
                    injectCineLoveEditorStyles(
                      doc,
                      false,
                      {
                        isAnimationPaused: false,
                        animationPreset: page.settings.animationPreset,
                        reduceMotionOnLowEnd: page.settings.reduceMotionOnLowEnd,
                      },
                      page.designState
                    );
                    applyDesignStateToCanvas(
                      doc,
                      page.designState,
                      page.settings,
                      false,
                      nodesRef.current
                    );
                    cleanTemplateWatermarks(doc);
                    window.setTimeout(() => {
                      setIsPreviewLoading(false);
                      if (isPreviewMotionDemoPlaying) {
                        triggerOpenEnvelope(doc);
                        startMotionDemo(doc, {
                          speed: previewMotionSpeed * 34,
                          delayAfterOpenMs: 250,
                          playAudio: !isPreviewMuted,
                          onProgress: (pct) => setPreviewMotionProgress(pct),
                          onStop: () => setIsPreviewMotionDemoPlaying(false),
                        });
                      } else {
                        // Gắn bộ lắng nghe mở thiệp: khi người dùng chạm mở thiệp thì tự động cuộn xuống luôn!
                        bindOpeningAndAutoScroll(doc, () => {
                          setIsPreviewMotionDemoPlaying(true);
                          triggerOpenEnvelope(doc);
                          startMotionDemo(doc, {
                            speed: previewMotionSpeed * 34,
                            delayAfterOpenMs: 250,
                            playAudio: !isPreviewMuted,
                            onProgress: (pct) => setPreviewMotionProgress(pct),
                            onStop: () => setIsPreviewMotionDemoPlaying(false),
                          });
                        });
                        if (page.settings.openingEffect === 'direct') {
                          triggerOpenEnvelope(doc);
                          startMotionDemo(doc, {
                            speed: previewMotionSpeed * 34,
                            delayAfterOpenMs: 250,
                            playAudio: !isPreviewMuted,
                            onProgress: (pct) => setPreviewMotionProgress(pct),
                            onStop: () => setIsPreviewMotionDemoPlaying(false),
                          });
                        }
                      }
                    }, 350);
                  }
                }}
              />
            </div>
          </div>

          {/* THANH ĐIỀU KHIỂN VIDEO DEMO CHUYỂN ĐỘNG & TIẾN TRÌNH THỰC TẾ (HUD) */}
          {isPreviewMotionDemoPlaying && (
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
              <div className="pointer-events-auto flex w-full max-w-md flex-col gap-2 rounded-2xl border border-white/20 bg-black/85 p-3 shadow-2xl backdrop-blur-xl text-white animate-in fade-in slide-in-from-bottom-3 duration-300">
                {/* Dòng 1: Tiêu đề trạng thái, % tiến trình và nút Mute */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
                    </span>
                    <span className="font-bold text-rose-300">
                      🎬 Video Demo Chuyển Động & Âm Nhạc
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] font-semibold text-amber-300">
                      {previewMotionProgress}%
                    </span>
                    <button
                      type="button"
                      onClick={handleTogglePreviewMute}
                      className="rounded-full p-1 text-gray-300 transition hover:bg-white/15 hover:text-white"
                      title={isPreviewMuted ? 'Bật nhạc thiệp' : 'Tắt tiếng'}
                    >
                      {isPreviewMuted ? (
                        <VolumeX className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-rose-400 animate-pulse" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Dòng 2: Thanh tiến trình cuộn trang thực tế */}
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-all duration-150"
                    style={{ width: `${previewMotionProgress}%` }}
                  />
                </div>

                {/* Dòng 3: Nút điều khiển Play/Pause, Replay, Tốc độ và Dừng */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleTogglePreviewMotionDemo}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95 cursor-pointer"
                    >
                      <Pause className="h-3.5 w-3.5 fill-current" />
                      <span>Tạm dừng</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReplayPreviewMotionDemo}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95 cursor-pointer"
                      title="Phát lại video demo từ đầu"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Phát lại</span>
                    </button>
                  </div>

                  {/* Chọn tốc độ 0.75x, 1x, 1.5x */}
                  <div className="flex items-center gap-0.5 rounded-xl bg-white/10 p-0.5 text-[11px]">
                    {([0.75, 1, 1.5] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => handleChangePreviewSpeed(spd)}
                        className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                          previewMotionSpeed === spd
                            ? 'bg-[#e11d48] text-white shadow-xs'
                            : 'text-gray-300 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const doc = previewIframeRef.current?.contentDocument;
                      if (doc) stopMotionDemo(doc);
                      setIsPreviewMotionDemoPlaying(false);
                    }}
                    className="rounded-xl bg-white/15 px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-white/25 hover:text-white"
                  >
                    Tắt HUD
                  </button>
                </div>
              </div>
            </div>
          )}
        </EditorModal>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: CẢNH BÁO ĐỔI MẪU THIỆP & TỰ ĐỘNG BACKUP (P1 FIX)              */}
      {/* ===================================================================== */}
      {pendingSwitchTemplate && (
        <EditorModal name="Xác nhận đổi mẫu thiệp" onDismiss={() => setPendingSwitchTemplate(null)} className="editor-confirm-modal">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-bold text-gray-900">
                Đổi sang mẫu “{pendingSwitchTemplate.name}”?
              </h3>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-gray-600">
              Để bạn hoàn toàn yên tâm thử mẫu mới, hệ thống sẽ{' '}
              <strong>tự động lưu một bản sao lưu của thiệp hiện tại</strong> vào mục{' '}
              <em>Khôi phục</em> trước khi chuyển mẫu.
            </p>
            <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-medium text-gray-800">
              <input
                type="checkbox"
                checked={keepTextOnSwitch}
                onChange={(e) => setKeepTextOnSwitch(e.target.checked)}
                className="h-4 w-4 accent-[#e11d48]"
              />
              <span>Giữ nguyên tên thiệp, nhạc nền & thông tin mừng cưới QR</span>
            </label>
            {saveError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{saveError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingSwitchTemplate(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Giữ mẫu cũ
              </button>
              <button
                type="button"
                onClick={handleConfirmSwitchTemplate}
                className="rounded-xl bg-[#e11d48] px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Sao lưu & Đổi sang mẫu này
              </button>
            </div>
          </div>
        </EditorModal>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: XUẤT BẢN & CHIA SẺ LINK / QR CODE (/thiep/:slug)             */}
      {/* ===================================================================== */}
      {showPublishModal && (
        <EditorModal name="Chia sẻ thiệp đã xuất bản" onDismiss={() => setShowPublishModal(false)} className="editor-publish-modal">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Đã xuất bản thành công (Rev #{page.publishedRevision})
              </span>
              <button
                type="button"
                aria-label="Đóng chia sẻ thiệp" onClick={() => setShowPublishModal(false)}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-3 text-lg font-extrabold text-gray-900">
              {page.settings.pageName}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Đường dẫn công khai đã được khóa an toàn ở Phiên bản #{page.publishedRevision}. Bạn có thể gửi đường dẫn hoặc mã QR dưới đây cho khách mời qua Zalo, Messenger hoặc in lên thiệp giấy.
            </p>
            {saveError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{saveError}</p>}

            <div className="my-4 flex justify-center">
              <div className="rounded-2xl border border-rose-100 bg-white p-3 shadow-md">
                <img src={qrShareUrl} alt="QR Thiệp cưới" className="h-40 w-40 object-contain" />
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2">
              <input
                type="text"
                readOnly
                aria-label="Đường dẫn thiệp đã xuất bản"
                value={publicUrl}
                className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-gray-800 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  setCopiedLink(true);
                  triggerToast('Đã sao chép đường dẫn thiệp cưới!');
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              <Link
                to={`/thiep/${publishedSlug}`}
                target="_blank"
                className="flex-1 rounded-xl border border-gray-900 bg-gray-900 py-2.5 text-center text-xs font-semibold text-white hover:bg-gray-800"
              >
                Xem thiệp như khách mời
              </Link>
              <Link
                to="/pages"
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 py-2.5 text-center text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                Quản lý danh sách thiệp
              </Link>
            </div>
          </div>
        </EditorModal>
      )}
    </div>
  );
}
