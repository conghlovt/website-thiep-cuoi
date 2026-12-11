import { useEffect, useRef, useState } from 'react';
import { Calendar, Heart, MapPin, Music, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { AdminTemplate } from '../../types/admin';
import { OPENING_EFFECT_LABELS, SCROLL_EFFECT_LABELS } from '../../data/templateConstants';
import { getReadableTextOnHex } from '../../utils/formatters';

interface LiveInvitationStageProps {
  template: AdminTemplate;
  overrideCouple?: {
    groomName: string;
    brideName: string;
    weddingDate: string;
    venueName: string;
  };
}

type CoverPhase = 'CLOSED' | 'OPENING' | 'OPENED';

export function LiveInvitationStage({ template, overrideCouple }: LiveInvitationStageProps) {
  const [coverPhase, setCoverPhase] = useState<CoverPhase>(
    template.openingEffect.type === 'NONE' ? 'OPENED' : 'CLOSED'
  );
  const [autoScrolling, setAutoScrolling] = useState(false);
  const [scrollReplayKey, setScrollReplayKey] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const groom = overrideCouple?.groomName || template.cover.sampleGroom;
  const bride = overrideCouple?.brideName || template.cover.sampleBride;
  const dateLabel = overrideCouple?.weddingDate || template.cover.sampleDate;
  const venueLabel = overrideCouple?.venueName || template.cover.sampleVenue;

  const clearOpenTimer = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearOpenTimer();
    setCoverPhase(template.openingEffect.type === 'NONE' ? 'OPENED' : 'CLOSED');
    setAutoScrolling(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    return clearOpenTimer;
  }, [template.id, template.openingEffect.type]);

  useEffect(() => {
    if (!autoScrolling) return;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const maxTop = container.scrollHeight - container.clientHeight;
      if (maxTop > 0) {
        if (container.scrollTop >= maxTop - 1) {
          container.scrollTop = 0;
        } else {
          container.scrollTop += 42 * dt;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoScrolling]);

  const replayOpening = () => {
    clearOpenTimer();
    setAutoScrolling(false);
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
    if (template.openingEffect.type === 'NONE') {
      setCoverPhase('OPENED');
      setScrollReplayKey((k) => k + 1);
      return;
    }
    setCoverPhase('CLOSED');
  };

  const triggerOpen = () => {
    if (coverPhase !== 'CLOSED') return;
    clearOpenTimer();
    setCoverPhase('OPENING');
    setScrollReplayKey((k) => k + 1);
    const waitMs = Math.max(160, template.openingEffect.durationMs);
    openTimerRef.current = window.setTimeout(() => {
      setCoverPhase('OPENED');
      openTimerRef.current = null;
    }, waitMs);
  };

  const toggleAutoScroll = () => {
    if (coverPhase === 'CLOSED') {
      triggerOpen();
    }
    setAutoScrolling((prev) => !prev);
  };

  const enabledSections = [...template.layoutSections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const scrollAnimClass =
    template.scrollEffect.preset === 'SCALE_REVEAL'
      ? 'stage-anim-scale'
      : template.scrollEffect.preset === 'SOFT_BLUR'
        ? 'stage-anim-blur'
        : 'stage-anim-fade-up';

  const durationStyle = `${template.openingEffect.durationMs}ms`;
  const primary = template.cover.primaryColor;
  const bg = template.cover.backgroundColor;
  const ink = template.cover.textColor;

  const isIphoneCover = template.openingEffect.type === 'IPHONE_SCREEN';
  const coverBg = isIphoneCover ? '#0f172a' : primary;
  const coverText = getReadableTextOnHex(coverBg);
  const isLightCover = coverText === '#111827';
  const hasDoorPanels =
    template.openingEffect.type === 'SLIDING_DOOR' || template.openingEffect.type === 'CURTAIN';
  const isOpening = coverPhase === 'OPENING';
  const showCover = template.openingEffect.type !== 'NONE' && coverPhase !== 'OPENED';
  const innerHidden = coverPhase === 'CLOSED';

  return (
    <div className="flex flex-col items-center">
      {/* Stage Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-3 w-full">
        <button
          type="button"
          onClick={replayOpening}
          className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Phát lại mở bìa
        </button>
        <button
          type="button"
          onClick={toggleAutoScroll}
          className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
        >
          {autoScrolling ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {autoScrolling ? 'Dừng cuộn' : 'Cuộn thử tự động'}
        </button>
      </div>

      {/* Liquid Glass Studio Phone Bezel */}
      <div
        className="relative w-full max-w-[314px] rounded-[36px] p-2.5 pt-2"
        style={{
          backgroundColor: 'var(--lg-glass-surface-strong)',
          border: '1px solid var(--lg-hairline-strong)',
          boxShadow: 'inset 0 1.5px 0 0 var(--lg-specular-top), var(--lg-shadow-float)',
        }}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-2 h-1 w-12 rounded-full"
          style={{ backgroundColor: 'var(--lg-hairline-strong)' }}
        />

        <div
          className="relative h-[552px] w-full overflow-hidden rounded-[26px]"
          style={{ backgroundColor: bg, color: ink }}
        >
          {/* Dynamic Opening Overlay (unmounted once OPENED so zero invisible occlusion remains) */}
          {showCover ? (
            <div
              data-stage-cover
              aria-hidden={isOpening}
              className={`absolute inset-0 z-20 flex flex-col items-center justify-between p-5 text-center transition-all ${
                isOpening ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
              style={{
                transitionDuration: durationStyle,
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                backgroundColor: coverBg,
                color: coverText,
                transform: isOpening
                  ? template.openingEffect.type === 'ENVELOPE' || isIphoneCover
                    ? 'translateY(-100%)'
                    : 'scale(1.06)'
                  : 'translateY(0) scale(1)',
              }}
            >
              {/* Sliding doors / curtain visual motif behind centered cover content */}
              {hasDoorPanels ? (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1/2 transition-transform"
                    style={{
                      transitionDuration: durationStyle,
                      backgroundColor: coverBg,
                      borderRight: isLightCover
                        ? '1px solid rgba(15, 23, 42, 0.08)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      transform: isOpening ? 'translateX(-100%)' : 'translateX(0)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-1/2 transition-transform"
                    style={{
                      transitionDuration: durationStyle,
                      backgroundColor: coverBg,
                      borderLeft: isLightCover
                        ? '1px solid rgba(15, 23, 42, 0.08)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      transform: isOpening ? 'translateX(100%)' : 'translateX(0)',
                    }}
                  />
                </>
              ) : null}

              <div className="relative z-10 w-full pt-4">
                <div
                  className="inline-block rounded-full px-3 py-1 text-xs font-medium tracking-widest uppercase"
                  style={{ backgroundColor: coverBg, opacity: 0.92 }}
                >
                  {template.cover.badgeText}
                </div>
                {isIphoneCover ? (
                  <div className="mt-4 rounded-2xl bg-white/15 p-3 text-left backdrop-blur-md">
                    <div className="text-xs font-semibold">Thiệp Mời Cưới · Vừa xong</div>
                    <div className="mt-1 text-xs opacity-90">
                      {groom} & {bride} trân trọng kính mời bạn tham dự lễ cưới.
                    </div>
                  </div>
                ) : null}
              </div>

              <div
                className="relative z-10 flex flex-col items-center rounded-2xl px-4 py-3"
                style={{ backgroundColor: coverBg }}
              >
                {template.cover.layoutVariant === 'SONG_HY' ? (
                  <div
                    className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 text-2xl font-bold"
                    style={{
                      borderColor: '#fde68a',
                      color: '#fef3c7',
                      backgroundColor: coverBg,
                    }}
                  >
                    囍
                  </div>
                ) : (
                  <div
                    className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border"
                    style={{
                      borderColor: isLightCover ? 'rgba(17, 24, 39, 0.25)' : 'rgba(255,255,255,0.45)',
                      backgroundColor: coverBg,
                    }}
                  >
                    <Heart className="h-6 w-6" />
                  </div>
                )}
                <div className="text-xl font-bold leading-snug">
                  {groom} & {bride}
                </div>
                <p className="mt-2 text-xs opacity-90 max-w-[220px]">{template.cover.envelopeGreeting}</p>
              </div>

              <div className="relative z-10 pb-4">
                <button
                  type="button"
                  onClick={triggerOpen}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold shadow-md cursor-pointer transition-transform hover:scale-105"
                  style={{
                    backgroundColor: isLightCover ? '#141b26' : '#ffffff',
                    color: isLightCover ? '#ffffff' : primary,
                  }}
                >
                  {template.openingEffect.ctaLabel || 'Mở thiệp'}
                </button>
              </div>
            </div>
          ) : null}

          {/* Scrollable Inner Invitation Canvas (hidden until cover begins opening to eliminate occlusion) */}
          <div
            key={scrollReplayKey}
            ref={scrollContainerRef}
            aria-hidden={innerHidden}
            className={`h-full overflow-y-auto px-4 py-5 space-y-4 ${
              innerHidden ? 'invisible pointer-events-none' : 'visible'
            }`}
          >
            {/* Top indicator */}
            <div className="flex items-center justify-between text-xs opacity-75">
              <span className="font-code">{template.code}</span>
              {template.openingEffect.autoPlayMusic ? (
                <span className="inline-flex items-center gap-1">
                  <Music className="h-3 w-3" /> Nhạc nền
                </span>
              ) : null}
            </div>

            {enabledSections.map((section, idx) => {
              const delay = `${Math.min(idx * template.scrollEffect.staggerMs, 600)}ms`;
              if (section.key === 'cover') {
                return (
                  <div
                    key={section.id}
                    className={`${scrollAnimClass} p-4 text-center ${
                      template.cover.layoutVariant === 'ARCH_STUDIO'
                        ? 'rounded-t-[90px] rounded-b-lg'
                        : ''
                    }`}
                    style={{
                      animationDelay: delay,
                      backgroundColor: `${primary}12`,
                      borderBottom: `1px solid ${primary}28`,
                    }}
                  >
                    <div className="text-xs font-semibold" style={{ color: primary }}>
                      {template.cover.badgeText}
                    </div>
                    <div className="mt-2 text-xl font-bold" style={{ color: ink }}>
                      {groom} & {bride}
                    </div>
                    <div className="mt-1 text-xs opacity-80">{dateLabel}</div>
                    {template.demoImages[0] ? (
                      <div
                        className="mt-3 h-28 w-full rounded-lg flex items-end p-2.5 text-left text-xs font-medium text-white overflow-hidden"
                        style={{
                          background: template.demoImages[0]?.url
                            ? `url(${template.demoImages[0]?.url}) center/cover`
                            : `linear-gradient(135deg, ${(template.demoImages[0]?.palette[0] || template.cover.primaryColor)}, ${(template.demoImages[0]?.palette[1] || template.cover.secondaryColor)})`,
                        }}
                      >
                        <span className="rounded bg-black/75 px-2 py-0.5">{template.demoImages[0].label}</span>
                      </div>
                    ) : null}
                  </div>
                );
              }

              if (section.key === 'album') {
                return (
                  <div
                    key={section.id}
                    className={`${scrollAnimClass} py-3 border-b`}
                    style={{ animationDelay: delay, borderColor: `${primary}20` }}
                  >
                    <div className="text-xs font-semibold mb-2" style={{ color: primary }}>
                      {section.label}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {template.demoImages.slice(0, 4).map((img) => (
                        <div
                          key={img.id}
                          className="h-20 rounded-lg p-2 flex items-end text-xs text-white font-medium"
                          style={{
                            background: img.url
                              ? `url(${img.url}) center/cover`
                              : `linear-gradient(135deg, ${img.palette[0]}, ${img.palette[1]})`,
                          }}
                        >
                          <span className="truncate rounded bg-black/75 px-1.5 py-0.5">{img.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={section.id}
                  className={`${scrollAnimClass} py-3 border-b`}
                  style={{
                    animationDelay: delay,
                    borderColor: `${primary}20`,
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: primary }}>
                    {section.key === 'countdown' ? (
                      <Calendar className="h-3.5 w-3.5" />
                    ) : section.key === 'map' ? (
                      <MapPin className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>{section.label}</span>
                  </div>
                  <p className="mt-1 text-xs opacity-80">
                    {section.key === 'map'
                      ? venueLabel
                      : section.key === 'countdown'
                        ? dateLabel
                        : `Khối nội dung #${section.order} đang hiển thị`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Motion meta summary */}
      <div className="mt-3 text-center text-xs space-y-0.5" style={{ color: 'var(--lg-ink-muted)' }}>
        <div>Mở bìa: {OPENING_EFFECT_LABELS[template.openingEffect.type]}</div>
        <div>Cuộn trang: {SCROLL_EFFECT_LABELS[template.scrollEffect.preset]}</div>
      </div>
    </div>
  );
}
