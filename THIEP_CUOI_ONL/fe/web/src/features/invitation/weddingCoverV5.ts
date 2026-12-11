import profiles from './weddingCoverV5Profiles.json' with { type: 'json' };
import portraitProfiles from './portraitEntryProfiles.json' with { type: 'json' };
import editorialProfiles from './editorialEntryProfiles.json' with { type: 'json' };
import atelierProfiles from './atelierEntryProfiles.json' with { type: 'json' };
import signatureProfiles from './signatureEntryProfiles.json' with { type: 'json' };
import heirloomProfiles from './heirloomEntryProfiles.json' with { type: 'json' };
import quartetProfiles from './quartetEntryProfiles.json' with { type: 'json' };
import folioProfiles from './folioEntryProfiles.json' with { type: 'json' };
import experimentalProfiles from './experimentalEntryProfiles.json' with { type: 'json' };
import illustratedProfiles from './illustratedEntryProfiles.json' with { type: 'json' };
import { resolveCleanTemplateImageUrl } from './templateCleanImages.js';

const coverProfiles = { ...profiles, ...portraitProfiles, ...editorialProfiles, ...atelierProfiles, ...signatureProfiles, ...heirloomProfiles, ...quartetProfiles, ...folioProfiles, ...experimentalProfiles, ...illustratedProfiles };
type Profile = (typeof coverProfiles)[keyof typeof coverProfiles];

export function getWeddingCoverV5(slug: string): Profile | undefined {
  const profile = coverProfiles[slug as keyof typeof coverProfiles];
  if (!profile) return undefined;
  const reviewed = { ...profile };
  if ('photo_clean_url' in reviewed && typeof reviewed.photo_clean_url === 'string') {
    reviewed.photo_clean_url = resolveCleanTemplateImageUrl(reviewed.photo_clean_url);
  }
  if ('secondaryPhoto' in reviewed && reviewed.secondaryPhoto) {
    reviewed.secondaryPhoto = { ...reviewed.secondaryPhoto, url: resolveCleanTemplateImageUrl(reviewed.secondaryPhoto.url) };
  }
  return reviewed;
}

/** Also serialized into the archived invitation document. Keep dependencies inside. */
export function installWeddingCoverV5(doc: Document, profile?: Profile): void {
  const win = doc.defaultView;
  if (!profile || !win || doc.querySelector('[data-v5-cover]')) return;

  const isReducedMotion = () =>
    win.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (typeof win.navigator.hardwareConcurrency === 'number' && win.navigator.hardwareConcurrency <= 2);

  const [width, height] = profile.size;
  const backdrop = profile.backdrop || 'radial-gradient(circle at 50% 35%, #f5ece2 0%, #e6d8ca 62%, #d2c0ae 100%)';
  const accent = profile.accent || '#b5834b';
  const buttonBackground = 'buttonBackground' in profile ? profile.buttonBackground : 'transparent';
  const buttonBorder = 'buttonBorder' in profile ? profile.buttonBorder : '0 solid transparent';
  const buttonShadow = 'buttonShadow' in profile ? profile.buttonShadow : 'none';
  const isDarkTheme = profile.effect === 'doors' || profile.effect === 'diptych';
  const coverDesign = 'coverDesign' in profile ? profile.coverDesign : undefined;
  const deliberateQuartet = 'coverComposition' in profile && /^(quartet|folio|avant|illustrated)-/.test(profile.coverComposition);
  const recipientPanel = 'recipientPanel' in profile && profile.recipientPanel;
  const materialLayers = new Map<string, HTMLElement>();

  // Every replacement cover owns the entry flow, including archived templates.
  doc.documentElement.dataset.v5SingleEntry = profile.code;

  const root = doc.createElement('section');
  root.dataset.v5Cover = profile.code;
  root.dataset.clEntryCover = profile.effect;
  if (coverDesign) root.dataset.v5Design = coverDesign;
  if ('coverComposition' in profile) root.dataset.v5Composition = profile.coverComposition;
  if (recipientPanel) root.dataset.v5RecipientPanel = 'true';
  if ('envelopePocket' in profile) root.style.setProperty('--v5-pocket-color', profile.envelopePocket);
  if ('envelopeFlap' in profile) root.style.setProperty('--v5-flap-color', profile.envelopeFlap);
  if ('paperBand' in profile) root.style.setProperty('--v5-band-color', profile.paperBand);
  root.setAttribute('aria-label', `Bìa thiệp cưới ${profile.title}`);
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.style.setProperty('--v5-backdrop', backdrop);
  root.style.setProperty('--v5-accent', accent);
  root.style.setProperty('--v5-photo-pos', profile.photoPosition || 'center 20%');
  root.style.setProperty('--v5-button-bg', buttonBackground);
  root.style.setProperty('--v5-button-border', buttonBorder);
  root.style.setProperty('--v5-button-shadow', buttonShadow);

  const css = doc.createElement('style');
  css.textContent = `
    @font-face{font-family:'Cover Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
    @font-face{font-family:'Cover Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
    @font-face{font-family:'Cover Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-normal-vietnamese.woff2') format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
    @font-face{font-family:'Cover Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-italic-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
    @font-face{font-family:'Cover Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-italic-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020-20AB,U+2113,U+2C60-2C7F,U+A720-A7FF}
    @font-face{font-family:'Cover Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/covers/noto-serif-display-400-italic-vietnamese.woff2') format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
    [data-v5-cover][data-v5-design] .v5-paper{border-radius:0;box-shadow:0 18px 48px rgba(35,38,30,.18)}
    [data-v5-cover][data-v5-design] .v5-open{border-radius:3px}
    [data-v5-cover][data-v5-design] .v5-btn-sheen{display:none}
    [data-v5-design="arch-vellum"] .v5-photo-wrap{border-radius:48% 48% 0 0}
    [data-v5-cover][data-v5-design] .v5-paper.v5-split-opening{background:transparent;box-shadow:none}
    html[data-v5-single-entry] :is(.slr-root,.ip-opening-container,.animated-image-overlay,.animated-background,.animated-image-container,.photobooth-opening,.opening-envelope-splash,.card-opening-overlay,.card-opening-container,.canvas-sliding-door--overlay,.envelope-container,.animated-envelope-component,.opening-envelope-page){display:none!important;visibility:hidden!important;pointer-events:none!important}
    [data-v5-cover]{position:fixed;inset:0;z-index:2147483000;background:var(--v5-backdrop,#eae2d8);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(8px,2vh,18px);box-sizing:border-box;overflow:auto;user-select:none;-webkit-tap-highlight-color:transparent}
    [data-v5-cover][hidden]{display:none}
    [data-v5-cover][data-v5-cover="CL84"][data-opening="true"] .v5-paper,
    [data-v5-cover][data-v5-cover="CL52"][data-opening="true"] .v5-paper{background:transparent;box-shadow:none}
    [data-v5-cover] .v5-split-opening > :not([data-v5-wing]){visibility:hidden!important}
    [data-v5-cover][data-v5-cover="CL77"] .v5-paper{background:#F7F4EE;transform-style:flat;border-radius:0;box-shadow:0 18px 44px rgba(52,43,35,.18)}
    [data-v5-cover="CL77"] .v5-paper::before{content:'';position:absolute;left:42%;right:42%;top:69.5%;height:1px;background:#C8B99F;pointer-events:none;z-index:4}
    [data-v5-cover="CL77"] .v5-photo-wrap{border:0;box-shadow:none}
    [data-v5-cover="CL77"] .v5-photo-wrap::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(40,32,27,.82),rgba(40,32,27,.2) 30%,transparent 55%);pointer-events:none}
    [data-v5-cover="CL77"] .v5-copy{font-weight:normal}
    [data-v5-cover="CL77"] [data-copy-key="title"]{letter-spacing:.065em}
    [data-v5-cover="CL77"] [data-copy-key="small"]{letter-spacing:.12em}
    [data-v5-cover][data-v5-cover="CL77"] .v5-open{border-radius:3px;background:#594B40;box-shadow:none;letter-spacing:.02em}
    [data-v5-cover="CL77"] .v5-btn-sheen{display:none}
    [data-v5-cover="CL17"] .v5-stage{perspective:none}
    [data-v5-cover="CL17"] .v5-paper{transform-style:flat;transition:none;box-shadow:none}
    [data-v5-cover][data-v5-cover="CL17"] .v5-paper{background:#641C29;border-radius:0}
    [data-v5-cover][data-v5-cover="CL84"] .v5-paper{background:#FFFCF7;border-radius:0}
    [data-v5-cover="CL17"] .v5-photo-wrap{border:1px solid #C4A371}
    [data-v5-cover="CL84"] .v5-photo-wrap{border:5px solid #F1EBE3}
    [data-v5-cover][data-v5-cover="CL17"] .v5-open,[data-v5-cover][data-v5-cover="CL84"] .v5-open{border-radius:3px}
    [data-v5-cover="CL17"] .v5-open{color:#63202A!important}
    [data-v5-cover="CL84"] .v5-open{color:#FFF9F2!important}
    [data-v5-cover="CL17"] .v5-btn-sheen,[data-v5-cover="CL84"] .v5-btn-sheen{display:none}
    [data-v5-cover] .v5-stage{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;max-width:560px;perspective:1500px}
    [data-v5-cover] .v5-paper{position:relative;width:min(100%,72dvh,540px);aspect-ratio:3/4;container-type:inline-size;transform-style:preserve-3d;transition:transform .36s cubic-bezier(.22,1,.36,1);background:${isDarkTheme ? '#3d0e16' : '#f7f1ea'};box-shadow:0 28px 68px rgba(18,7,6,.34),0 6px 18px rgba(18,7,6,.18);border-radius:4px}
    [data-v5-cover] .v5-layer{position:absolute;box-sizing:border-box;margin:0}
    [data-v5-cover] .v5-photo-wrap{overflow:hidden;background:#e8dfd6}
    [data-v5-cover] .v5-photo{width:100%;height:100%;display:block;object-fit:cover;object-position:var(--v5-photo-pos,center 20%);pointer-events:none}
    [data-v5-cover] img.v5-layer{pointer-events:none;object-fit:contain}
    [data-v5-cover] .v5-copy{display:flex;align-items:center;justify-content:center;line-height:1.12;text-align:center;letter-spacing:normal;overflow:hidden;pointer-events:none}
    [data-v5-cover] .v5-copy span{display:block;max-width:100%;white-space:pre-line;overflow-wrap:break-word}
    [data-v5-cover] button{cursor:pointer}
    [data-v5-cover] .v5-open{pointer-events:auto;border:var(--v5-button-border,0);background:var(--v5-button-bg,transparent);box-shadow:var(--v5-button-shadow,none);border-radius:999px;padding:0 1.2em;min-height:44px;transform:translateY(calc((var(--v5-height) - max(var(--v5-height),44px))/2));transition:transform .22s ease,filter .22s ease}
    [data-v5-cover] .v5-open:hover{transform:translateY(calc((var(--v5-height) - max(var(--v5-height),44px))/2)) scale(1.03)}
    [data-v5-cover] .v5-open:active{transform:translateY(calc((var(--v5-height) - max(var(--v5-height),44px))/2)) scale(.97)}
    [data-v5-cover] .v5-btn-sheen{pointer-events:none;overflow:hidden;border-radius:999px;opacity:.65}
    [data-v5-cover] .v5-btn-sheen::after{content:'';position:absolute;inset:-20% -60%;background:linear-gradient(108deg,transparent 36%,rgba(255,250,240,.42) 50%,transparent 64%);transform:translateX(-65%);animation:v5Sheen 4.4s ease-in-out infinite}
    [data-v5-cover] .v5-atmosphere{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20}
    [data-v5-cover] .v5-aura{position:absolute;inset:0;pointer-events:none;opacity:.45;animation:v5Aura 5.2s ease-in-out infinite}
    [data-v5-cover] .v5-leaf{position:absolute;width:1.4cqw;height:.85cqw;border-radius:80% 10% 80% 10%;background:linear-gradient(135deg,#e2a45b,#b9692d);opacity:0;animation:v5LeafDrift 8.5s linear infinite}
    [data-v5-cover] .v5-mote{position:absolute;width:.9cqw;height:.9cqw;border-radius:50%;background:radial-gradient(circle,rgba(255,248,232,.95),rgba(255,248,232,0));opacity:0;animation:v5MoteFloat 6.8s ease-in-out infinite}
    [data-v5-cover] .v5-seal-ring{pointer-events:none;border-radius:50%;border:1px solid rgba(215,171,102,.55);box-shadow:0 0 18px rgba(215,171,102,.32);animation:v5SealPulse 3.6s ease-in-out infinite}
    [data-v5-cover] .v5-ribbon-glint{pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,.18) 0%,transparent 7%,transparent 93%,rgba(255,255,255,.18) 100%);animation:v5Aura 4.2s ease-in-out infinite}
    [data-v5-cover] .v5-tag-sway{animation:v5TagSway 4.8s ease-in-out infinite}
    [data-v5-cover][data-opening="true"] .v5-btn-sheen::after,
    [data-v5-cover][data-opening="true"] .v5-aura,
    [data-v5-cover][data-opening="true"] .v5-leaf,
    [data-v5-cover][data-opening="true"] .v5-mote,
    [data-v5-cover][data-opening="true"] .v5-seal-ring,
    [data-v5-cover][data-opening="true"] .v5-ribbon-glint,
    [data-v5-cover][data-opening="true"] .v5-tag-sway{animation:none!important}
    [data-v5-cover]:is([data-cl-entry-cover="album"],[data-cl-entry-cover="blush-envelope"],[data-cl-entry-cover="rose-seal"],[data-cl-entry-cover="silver-vellum"]) .v5-btn-sheen::after{animation:none;transform:translateX(-65%)}
    [data-v5-cover] button:focus-visible{outline:2px solid var(--v5-accent);outline-offset:2px}
    [data-v5-cover] .v5-hint{margin-top:clamp(6px,1.2vh,12px);font:500 12px/1.35 'Segoe UI',system-ui,-apple-system,sans-serif;letter-spacing:.02em;color:${isDarkTheme ? 'rgba(255,242,230,.82)' : 'rgba(74,48,40,.78)'};text-align:center;pointer-events:none}
    .v5-replay{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:9990;display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(138,56,39,.26);border-radius:999px;padding:8px 14px;min-height:36px;background:rgba(255,250,244,.9);backdrop-filter:blur(8px);color:#5c281e;font:500 12px/1 'Segoe UI',system-ui,-apple-system,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.14);cursor:pointer;transition:transform .2s ease,opacity .2s ease}
    .v5-replay[hidden]{display:none}
    .v5-replay:hover{transform:translateY(-1px)}
    .v5-shadow-flap{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(22,8,6,0),rgba(22,8,6,.26))}
    .v5-seam-glow{position:absolute;top:4%;bottom:4%;left:50%;width:4px;transform:translateX(-50%);pointer-events:none;border-radius:999px;background:linear-gradient(180deg,transparent,rgba(244,210,138,.92),transparent);box-shadow:0 0 22px rgba(244,210,138,.75);opacity:0}
    .v5-door-wing{position:absolute;top:0;bottom:0;width:50%;pointer-events:none;background:linear-gradient(180deg,rgba(96,17,24,.94),rgba(66,9,15,.96));border:1.5px solid rgba(210,182,140,.72);box-sizing:border-box;box-shadow:inset 0 0 24px rgba(0,0,0,.35)}
    @keyframes v5Sheen{0%,55%{transform:translateX(-65%)}85%,100%{transform:translateX(85%)}}
    @keyframes v5Aura{0%,100%{opacity:.28}50%{opacity:.62}}
    @keyframes v5SealPulse{0%,100%{transform:scale(1);opacity:.48}50%{transform:scale(1.06);opacity:.88}}
    @keyframes v5TagSway{0%,100%{transform:rotate(-1.3deg)}50%{transform:rotate(1.3deg)}}
    @keyframes v5LeafDrift{0%{transform:translate3d(0,-6cqw,0) rotate(0deg);opacity:0}18%{opacity:.78}82%{opacity:.55}100%{transform:translate3d(-14cqw,68cqw,0) rotate(220deg);opacity:0}}
    @keyframes v5MoteFloat{0%,100%{transform:translate3d(0,0,0) scale(.85);opacity:.15}50%{transform:translate3d(2cqw,-5cqw,0) scale(1.15);opacity:.68}}
    @media (max-height:500px){[data-v5-cover] .v5-hint{display:none}}
    @media (prefers-reduced-motion:reduce){
      [data-v5-cover] .v5-btn-sheen::after,[data-v5-cover] .v5-aura,[data-v5-cover] .v5-leaf,[data-v5-cover] .v5-mote,[data-v5-cover] .v5-seal-ring,[data-v5-cover] .v5-ribbon-glint,[data-v5-cover] .v5-tag-sway{animation:none!important}
      [data-v5-cover] .v5-paper{transition:none}
    }
    html[data-v5-pending] #root-page-container *{animation-play-state:paused!important}
  `;
  if (coverDesign) css.textContent += `
    [data-v5-design]{padding:14px;background:var(--v5-backdrop);scrollbar-color:var(--v5-accent) var(--v5-backdrop)}
    [data-v5-design] .v5-stage{max-width:560px}
    [data-v5-design] .v5-paper{width:100%;height:calc(100svh - 28px);max-height:900px;aspect-ratio:auto;transform-style:preserve-3d;isolation:isolate}
    [data-v5-design] .v5-copy{font-family:'Cover Serif',serif!important;line-height:1.18;font-weight:400}
    [data-v5-design] .v5-paper > img.v5-layer:first-child{object-fit:fill}
    [data-v5-design] :is([data-copy-key='date'],[data-copy-key='button']){font-family:'Segoe UI',sans-serif!important;letter-spacing:.035em}
    [data-v5-design] [data-copy-key='invitation']{line-height:1.25}
    [data-v5-design] .v5-open{gap:10px;border-radius:2px;transition:filter .2s,background-color .2s}
    [data-v5-design] .v5-open:hover{filter:brightness(.94);transform:translateY(calc((var(--v5-height) - max(var(--v5-height),44px))/2))}
    [data-v5-design] .v5-open:focus-visible{outline:3px solid currentColor;outline-offset:4px}
    [data-v5-design][data-opening='true'] .v5-open{pointer-events:none;filter:brightness(.9)}
    [data-v5-design] .v5-atmosphere{display:none}
    [data-v5-design] .v5-material{pointer-events:none;box-sizing:border-box}
    [data-v5-design] .v5-photo-wrap[data-photo-fallback='true']::before{content:'Ảnh cưới';position:absolute;inset:0;display:grid;place-items:center;background:#EEE8DE;color:#534739;font:16px 'Cover Serif',serif;z-index:1}
    [data-v5-design] .v5-arrow{width:1.05em;height:1.05em;flex:none}
    [data-v5-design='envelope'] .v5-photo-wrap{box-shadow:0 8px 18px rgba(77,30,26,.12)}
    [data-v5-design='envelope'] .v5-pocket{background:var(--v5-pocket-color,#77242D);box-shadow:0 -8px 18px rgba(83,24,32,.13)}
    [data-v5-design='envelope'] .v5-pocket::after{content:'';position:absolute;inset:0;background:linear-gradient(32deg,transparent 49.7%,rgba(248,211,191,.14) 50%,transparent 50.3%),linear-gradient(-32deg,transparent 49.7%,rgba(248,211,191,.14) 50%,transparent 50.3%)}
    [data-v5-design='envelope'] .v5-flap{background:var(--v5-flap-color,#8D303B);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center}
    [data-v5-design='garden-doors'] .v5-paper{background:#183E32}
    [data-v5-design='garden-doors'] .v5-open{border-radius:0}
    [data-v5-design='sea-frame'] .v5-photo-wrap::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,40,57,.56),transparent 38%,transparent 50%,rgba(15,49,66,.9) 100%)}
    [data-v5-design='sea-frame'] [data-copy-key='title']{font-style:italic}
    [data-v5-design='paper-window']{
      --v5-aperture:polygon(14% 35%, 61% 24%, 86% 32%, 86% 66%, 14% 66%);
    }
    [data-v5-design='paper-window'] .v5-photo-wrap{clip-path:var(--v5-aperture)}
    @media(max-width:599px) and (min-height:501px){
      :is([data-v5-cover='CL65'],[data-v5-cover='CL59']) .v5-paper{
        width:min(100%,calc((100svh - 28px) * .75));height:auto;aspect-ratio:3/4
      }
    }
    [data-v5-cover='CL59'] .v5-open{white-space:nowrap}
    [data-v5-cover='CL147'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:capitalize}
    [data-v5-cover='CL140'] .v5-photo-wrap{height:auto!important;aspect-ratio:1;transform:translateY(-50%);border-radius:50%;
      background:repeating-radial-gradient(circle,#27322D 0 3%,#59695D 3.15% 3.35%,#27322D 3.5% 4.5%)}
    [data-v5-cover='CL140'] .v5-photo{position:absolute;inset:15%;width:70%;height:70%;border-radius:50%}
    [data-v5-design='arch-vellum'] .v5-photo-wrap{border-radius:50% 50% 0 0;box-shadow:0 10px 22px rgba(80,63,44,.13)}
    [data-v5-design='arch-vellum'] .v5-vellum{background:linear-gradient(120deg,rgba(250,246,234,.35),rgba(250,246,234,.08) 55%,rgba(250,246,234,.28));border:1px solid rgba(255,252,242,.65);backdrop-filter:blur(.5px);transform-origin:top center}
    [data-v5-design='blush-fold'] .v5-photo-wrap{border:10px solid #FFFDF9;border-bottom-width:25px;transform:rotate(-3deg);box-shadow:0 12px 28px rgba(87,55,62,.18);overflow:hidden}
    [data-v5-design='blush-fold'] .v5-band{background:var(--v5-band-color,#EAD4D6);box-shadow:0 5px 9px rgba(105,64,75,.08)}
    [data-v5-cover="CL76"] .v5-photo-wrap::after{background:linear-gradient(0deg,rgba(28,34,26,.17),transparent 32%)}
    [data-v5-cover="CL76"] [data-copy-key='date']{font-variant-numeric:tabular-nums;letter-spacing:.12em}
    [data-v5-design='blush-fold'] .v5-band::after{content:'';position:absolute;inset:7px 0;border-top:1px solid #D7B8BF;border-bottom:1px solid #D7B8BF}
    [data-v5-design='atelier'] .v5-paper{height:auto;aspect-ratio:3/4;border-radius:0;transform-style:flat;box-shadow:0 16px 40px rgba(25,30,20,.18)}
    [data-v5-design='atelier'] :is([data-copy-key='button'],[data-copy-key='date']){font-size:max(16px,4.9cqw)!important;white-space:nowrap}
    [data-v5-design='atelier'] .v5-open{padding:0 .65em;gap:6px}
    [data-v5-cover='CL131'] .v5-photo{object-fit:contain}
    [data-v5-cover='CL131'] .v5-photo-wrap{background:#8B1220}
    [data-v5-design='atelier'] .v5-btn-sheen{display:none}
    [data-v5-design='atelier'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:capitalize}
    [data-v5-cover='CL131'] :is([data-copy-key='bride'],[data-copy-key='groom']){justify-content:flex-start;text-align:left}
    [data-v5-cover='CL130'] .v5-photo-wrap{transform:rotate(-2deg);border:7px solid #FFF9F5;box-shadow:0 9px 18px rgba(90,30,42,.13)}
    [data-v5-design='signature'] .v5-paper{height:auto;aspect-ratio:3/4;border-radius:0;transform-style:flat;box-shadow:0 15px 38px rgba(35,23,21,.18)}
    [data-v5-design='signature'] .v5-copy{line-height:1.1;overflow:visible}
    [data-v5-design='signature'] .v5-btn-sheen{display:none}
    [data-v5-design='signature'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:capitalize;text-wrap:balance}
    [data-v5-design='signature'] :is([data-copy-key='button'],[data-copy-key='date']){font-size:max(16px,5.15cqw)!important;white-space:nowrap}
    [data-v5-design='signature'] .v5-open{padding:0 .65em;gap:8px}
    [data-v5-design='signature'] .v5-secondary-photo{object-fit:cover;z-index:3}
    [data-v5-design='signature'] .v5-ornament{object-fit:contain;z-index:4}
    [data-v5-cover='CL46'] .v5-photo-wrap{border-radius:0}
    [data-v5-cover='CL46'] .v5-photo{object-fit:cover;background:#D9D9D7}
    [data-v5-cover='CL38'] .v5-photo-wrap{background:transparent}
    [data-v5-cover='CL38'] .v5-photo{object-fit:contain}
    [data-v5-cover='CL36'] .v5-photo-wrap{clip-path:polygon(0 0,100% 0,100% 100%,0 93%)}
    [data-v5-cover='CL57'] .v5-photo-wrap::after{content:'';position:absolute;inset:62% 4.58% 2.8%;background:#462E35;pointer-events:none}
    [data-v5-cover='CL04'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:none}
    [data-v5-cover='CL14'] .v5-photo-wrap{border-radius:50%}
    [data-v5-cover='CL31'] :is(.v5-photo-wrap,.v5-secondary-photo){border:5px solid #F2DABB}
    [data-v5-cover='CL18'] .v5-photo-wrap{border:5px solid #FFF6E8}
    [data-v5-cover='CL18'] .v5-secondary-photo{border:5px solid #FFF6E8}
    [data-v5-cover='CL32'] .v5-photo-wrap{clip-path:polygon(8% 0,92% 0,92% 8%,100% 8%,100% 100%,0 100%,0 8%,8% 8%)}
    [data-v5-composition='wine-window'] .v5-photo-wrap{clip-path:polygon(7% 0,93% 0,100% 7%,100% 93%,93% 100%,7% 100%,0 93%,0 7%)}
    [data-v5-composition='linen-fold'] :is([data-copy-key='bride'],[data-copy-key='groom']){justify-content:flex-start;text-align:left}
    [data-v5-composition='olive-seal'] .v5-photo-wrap{background:transparent}
    [data-v5-composition='olive-seal'] .v5-photo{object-fit:contain}
    [data-v5-composition='copper-arch'] .v5-photo-wrap{clip-path:polygon(5% 0,95% 0,100% 6%,100% 94%,95% 100%,5% 100%,0 94%,0 6%)}
    [data-v5-composition='pearl-letter'] .v5-ornament{filter:drop-shadow(0 3px 3px rgba(95,74,41,.12))}
    @font-face{font-family:'Quartet Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/quartet-serif-v2-normal.ttf') format('truetype')}
    @font-face{font-family:'Quartet Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/covers/quartet-serif-v2-italic.ttf') format('truetype')}
    [data-v5-cover][data-v5-composition^='quartet-'] .v5-copy{font-family:'Quartet Serif',Georgia,serif!important;font-synthesis:none;line-height:1.2}
    [data-v5-cover][data-v5-composition^='quartet-'] [data-copy-key='date']{line-height:1.1}
    [data-v5-cover][data-v5-composition^='quartet-'] .v5-open{border-radius:2px;min-height:44px;box-shadow:none}
    [data-v5-composition^='quartet-'] :is([data-copy-key='bride'],[data-copy-key='groom']){font-family:'Cover Serif',Georgia,serif!important;text-transform:none}
    [data-v5-cover][data-v5-composition='quartet-122'] .v5-paper{background:#9B1C29}
    [data-v5-composition='quartet-122'] .v5-photo-wrap{border:10px solid #FFF9EF}
    [data-v5-composition='quartet-129'] .v5-paper{mask:radial-gradient(circle at 75% 0,transparent 0 2.7cqw,#000 2.9cqw) top/100% 51% no-repeat,radial-gradient(circle at 75% 100%,transparent 0 2.7cqw,#000 2.9cqw) bottom/100% 51% no-repeat}
    [data-v5-composition='quartet-129'] .v5-photo-wrap{border-radius:0}
    [data-v5-composition='quartet-129'] :is([data-copy-key='groom'],[data-copy-key='bride'],[data-copy-key='ampersand']){justify-content:flex-start;text-align:left}
    [data-v5-cover][data-v5-composition='quartet-129'] .v5-open{flex-direction:column;gap:5px;padding:8px 2px;white-space:normal}
    [data-v5-composition='quartet-129'] .v5-open span{white-space:normal;overflow-wrap:normal}
    [data-v5-composition='quartet-129'] [data-copy-key='title'] span{white-space:pre;overflow-wrap:normal}
    [data-v5-composition='quartet-153'] .v5-photo-wrap{border:14px solid #FFF9EE;border-bottom-width:55px;transform:rotate(6deg);box-shadow:0 14px 30px rgba(62,44,32,.18)}
    [data-v5-composition='quartet-153'] .v5-secondary-photo{border:14px solid #FFF9EE;border-bottom-width:50px;transform:rotate(-7deg);box-shadow:0 12px 26px rgba(62,44,32,.15)}
    [data-v5-composition='quartet-153'] [data-copy-key='groom']{line-height:1.15}
    [data-v5-cover][data-v5-composition='quartet-153'] .v5-open{padding:0 .1em;gap:3px}
    [data-v5-composition^='quartet-'] .v5-open:focus-visible{outline-color:var(--v5-accent)}
    [data-v5-composition='quartet-122'] .v5-open:focus-visible{outline-color:#FFF4E4}
    @container(max-width:280px){[data-v5-design='signature'] .v5-arrow{display:none}}
    [data-v5-design] .v5-copy span{overflow-wrap:anywhere}
    @media(min-width:600px),(max-height:500px){[data-v5-design] .v5-paper{width:min(100%,calc((100svh - 48px)*.75),560px);height:auto;aspect-ratio:3/4;max-height:none}}
  `;
  css.textContent += `
    [data-v5-cover][data-v5-composition^='avant-'] .v5-paper{width:min(100%,calc((100svh - 32px)*.75),560px);height:auto;aspect-ratio:3/4;border-radius:0}
    [data-v5-cover][data-v5-composition^='avant-'] .v5-copy{font-family:'Quartet Serif',Georgia,serif!important;font-synthesis:none;line-height:1.15}
    [data-v5-composition^='avant-'] [data-copy-key='invitation']{font-size:max(12px,3.55cqw)!important;line-height:1.25}
    [data-v5-composition^='avant-'] [data-copy-key='guest']{font-size:clamp(16px,5.1cqw,26px)!important;line-height:1.15}
    [data-v5-composition^='avant-'] [data-copy-key='date']{font-size:max(14px,5cqw)!important;line-height:1.2}
    [data-v5-composition^='avant-'] .v5-open{border-radius:0;min-height:44px;padding:0 .3em;white-space:nowrap}
    [data-v5-composition^='avant-'] .v5-copy::selection{background:#D6B993;color:#23221F}
    [data-v5-composition='avant-40'] [data-copy-key='date']{font-size:11.4cqw!important;line-height:1.6}
    [data-v5-composition='avant-40'] [data-copy-key='date'] span{white-space:pre-line}
    [data-v5-composition='avant-8'] .v5-photo-wrap{background:transparent;overflow:visible}
    [data-v5-composition='avant-8'] .v5-photo{object-fit:contain}
    [data-v5-composition='avant-29'] :is([data-copy-key='bride'],[data-copy-key='groom']){transform:rotate(-7deg)}
    [data-v5-composition='avant-70'] .v5-secondary-photo{border:10px solid #F9F5E9;transform:rotate(7deg)}
    [data-v5-composition='avant-70'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:uppercase}
    [data-v5-composition='avant-133'] [data-copy-key='bride']{font-style:italic;transform:rotate(-5deg)}
    [data-v5-composition='avant-133'] [data-copy-key='groom']{transform:rotate(4deg)}
    [data-v5-composition='avant-29'] .v5-open{color:#234B5C!important}
    [data-v5-composition='avant-133'] .v5-open{color:#BA1728!important}
    [data-v5-composition^='avant-'] .v5-open span{color:inherit!important}
    [data-v5-cover][data-v5-composition^='illustrated-'] .v5-paper{width:min(100%,calc((100svh - 32px)*.75),560px);height:auto;aspect-ratio:3/4;border-radius:0}
    [data-v5-cover][data-v5-composition^='illustrated-'] .v5-copy{font-family:'Quartet Serif',Georgia,serif!important;font-synthesis:none;line-height:1.15}
    [data-v5-composition^='illustrated-'] [data-copy-key='invitation']{font-size:max(12px,3.55cqw)!important;line-height:1.25}
    [data-v5-composition^='illustrated-'] [data-copy-key='guest']{font-size:clamp(16px,5.1cqw,26px)!important;line-height:1.15}
    [data-v5-composition^='illustrated-'] [data-copy-key='date']{font-size:max(14px,5cqw)!important;line-height:1.2}
    [data-v5-composition^='illustrated-'] .v5-open{border-radius:0;min-height:44px;padding:0 .3em;white-space:nowrap}
    [data-v5-composition^='illustrated-'] .v5-open span{color:inherit!important}
    [data-v5-composition^='illustrated-'] .v5-copy::selection{background:#D6B993;color:#23221F}
    [data-v5-composition^='illustrated-'] .v5-photo-wrap{background:transparent}
    [data-v5-composition^='illustrated-'] .v5-photo{object-fit:contain}
    [data-v5-composition='illustrated-5'] .v5-photo{object-fit:cover;object-position:center}
    [data-v5-composition='illustrated-50'] .v5-photo{object-fit:cover;object-position:center 22%}
    [data-v5-composition='illustrated-58'] .v5-photo{object-fit:cover;object-position:center bottom}
    [data-v5-composition='illustrated-62'] .v5-photo{position:absolute;left:13%;bottom:0;width:74%;height:auto;object-fit:contain}
    [data-v5-composition='illustrated-50'] .v5-open{color:#6F252B!important}
    [data-v5-cover][data-v5-composition^='folio-'] .v5-copy{font-family:'Quartet Serif',Georgia,serif!important;font-synthesis:none;line-height:1.12}
    [data-v5-cover][data-v5-composition^='folio-'] .v5-paper{width:min(100%,calc((100svh - 32px)*.75),560px);height:auto;aspect-ratio:3/4;border-radius:0}
    [data-v5-composition^='folio-'] [data-copy-key='invitation']{font-size:max(12px,3.55cqw)!important}
    [data-v5-composition^='folio-'] [data-copy-key='guest']{font-size:clamp(16px,5.1cqw,26px)!important;line-height:1.15}
    [data-v5-composition^='folio-'] .v5-open{border-radius:0;min-height:44px;padding:0 .3em;white-space:nowrap}
    [data-v5-composition^='folio-'] [data-copy-key='date']{font-size:max(15px,4.8cqw)!important}
    [data-v5-composition='folio-95'] [data-copy-key='date']{font-size:10.5cqw!important;letter-spacing:-.03em}
    [data-v5-composition='folio-7'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-align:left;justify-content:flex-start}
    [data-v5-composition='folio-6'] .v5-photo-wrap{transform:rotate(-3deg);border:10px solid #F5EBDD;box-shadow:0 12px 26px rgba(0,0,0,.25)}
    [data-v5-composition='folio-94'] .v5-photo-wrap{border-radius:50% 50% 0 0;filter:grayscale(1)}
    [data-v5-composition='folio-109'] .v5-photo-wrap{filter:grayscale(1)}
    [data-v5-composition='folio-109'] [data-copy-key='date']{writing-mode:vertical-rl;letter-spacing:.08em}
    [data-v5-composition='folio-95'] .v5-photo{object-position:center 12%}
    [data-v5-composition='folio-64'] .v5-open{background:#244034;color:#FFF9EF}
    [data-v5-composition='folio-94'] :is([data-copy-key='bride'],[data-copy-key='groom']){text-transform:capitalize}
    [data-v5-composition^='folio-'] .v5-copy::selection{background:#D6B993;color:#23221F}
    @font-face{font-family:'Quartet Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/quartet-serif-v2-normal.ttf') format('truetype')}
    [data-v5-cover][data-v5-recipient-panel] .v5-stage{width:min(100%,calc((100svh - 176px)*.75),560px);gap:0}
    [data-v5-cover][data-v5-recipient-panel] .v5-paper{width:100%;height:auto;max-height:none;aspect-ratio:3/4}
    [data-v5-cover] .v5-recipient{box-sizing:border-box;width:100%;min-height:108px;padding:14px 18px 16px;text-align:center;background:#fff8ee;color:#4e332a;border-top:1px solid var(--v5-accent);font-family:'Quartet Serif',serif;font-synthesis:none;line-height:1.35}
    [data-v5-cover] .v5-recipient-caption{display:block;font-size:13px;margin-bottom:7px}
    [data-v5-cover] .v5-recipient [data-copy-key='guest']{font-size:18px;line-height:1.35;overflow-wrap:anywhere;text-wrap:balance}
    [data-v5-composition='quartet-122'] .v5-recipient{background:#9b1c29;color:#fff4e4;border-color:#e5b387}
    [data-v5-composition='quartet-129'] .v5-recipient{background:#f4ead6;color:#614830;border-color:#a87b38}
    [data-v5-composition='quartet-153'] .v5-recipient{background:#fff9ee;color:#853d32;border-color:#b0785c;transform:rotate(-1deg)}
    @media(max-height:550px){[data-v5-cover][data-v5-recipient-panel] .v5-stage{width:min(100%,calc((100svh - 150px)*.75));gap:8px}[data-v5-cover] .v5-recipient{min-height:0;padding:8px;font-size:14px}[data-v5-cover] .v5-recipient [data-copy-key='guest']{font-size:14px}}
  `;
  doc.head.append(css);

  const stage = doc.createElement('div');
  stage.className = 'v5-stage';
  root.append(stage);

  const paper = doc.createElement('div');
  paper.className = 'v5-paper';
  stage.append(paper);

  const placeBox = (element: HTMLElement, [x, y, w, h]: number[]) => {
    Object.assign(element.style, {
      left: `${(x / width) * 100}%`,
      top: `${(y / height) * 100}%`,
      width: `${(w / width) * 100}%`,
      height: `${(h / height) * 100}%`,
    });
    element.classList.add('v5-layer');
    paper.append(element);
  };

  const makeImage = (src: string, alt = '', box = [0, 0, width, height], z = 1) => {
    const node = doc.createElement('img');
    node.src = src;
    node.alt = alt;
    node.loading = 'eager';
    node.decoding = 'sync';
    node.style.zIndex = String(z);
    placeBox(node, box);
    return node;
  };

  const assetUrl = (file: string) => `/images/covers/v5/${profile.code.replace(/^CL(?=\d)/, 'L')}/${file}`;

  // Preserve original V5 layer stacking: background (1) -> frame (2) -> photoWrap (3) -> decoration (4) -> buttonLayer (5) -> text (6/7)
  const background = makeImage(assetUrl(profile.paper_background), '', [0, 0, width, height], 1);
  const frame = makeImage(assetUrl(profile.frame_layer), '', [0, 0, width, height], 2);

  const photoWrap = doc.createElement('div');
  photoWrap.className = 'v5-photo-wrap';
  photoWrap.style.zIndex = '3';
  if ('hidePhoto' in profile && profile.hidePhoto) photoWrap.hidden = true;
  placeBox(photoWrap, profile.photo_box_px);

  const photo = doc.createElement('img');
  photo.className = 'v5-photo';
  photo.alt = 'Ảnh cưới';
  photo.loading = 'eager';
  photo.decoding = 'sync';
  const fallbackAssetPhoto = coverDesign ? new win.URL(assetUrl(profile.photo_file), doc.baseURI).href : assetUrl(profile.photo_file);
  const defaultCleanPhoto = ('photo_clean_url' in profile && profile.photo_clean_url) || fallbackAssetPhoto;
  photo.src = defaultCleanPhoto;
  let originalPhoto = photo.src;
  let requestedPhoto = originalPhoto;
  photo.addEventListener('error', () => {
    if (photo.src !== originalPhoto) {
      photo.src = originalPhoto;
    } else if (photo.src !== fallbackAssetPhoto) {
      photo.src = fallbackAssetPhoto;
    }
    if (coverDesign) photoWrap.dataset.photoFallback = String(photo.src === fallbackAssetPhoto);
  });
  if (coverDesign) photo.addEventListener('load', () => {
    if (photo.src !== fallbackAssetPhoto) delete photoWrap.dataset.photoFallback;
  });
  photoWrap.append(photo);
  if ('secondaryPhoto' in profile && profile.secondaryPhoto) {
    const extra = makeImage(profile.secondaryPhoto.url, 'Ảnh chân dung trong thiệp gốc', profile.secondaryPhoto.box, 3);
    extra.classList.add('v5-secondary-photo');
    extra.style.objectPosition = profile.secondaryPhoto.position;
  }
  if ('ornament' in profile && profile.ornament) {
    const ornament = makeImage(profile.ornament.url, 'Dấu hỷ từ thiệp gốc', profile.ornament.box, 4);
    ornament.classList.add('v5-ornament');
  }

  const decoration = makeImage(assetUrl(profile.decoration), '', [0, 0, width, height], 4);
  const buttonLayer = makeImage(assetUrl(profile.button_layer), '', [0, 0, width, height], 5);
  const material = (key: string, box: number[], z: number) => {
    const part = doc.createElement('div');
    part.className = `v5-material v5-${key}`;
    part.dataset.v5Material = key;
    part.setAttribute('aria-hidden', 'true');
    part.style.zIndex = String(z);
    placeBox(part, box);
    materialLayers.set(key, part);
    return part;
  };
  if (coverDesign === 'envelope') {
    material('pocket', [0, 1000, 1200, 600], 4);
    material('flap', [0, 1000, 1200, 195], 5);
  } else if (coverDesign === 'arch-vellum') {
    material('vellum', [75, 120, 1050, 815], 4);
  } else if (coverDesign === 'blush-fold') {
    const band = material('band', [0, 820, 1200, 120], 13);
    band.dataset.v5Wing = 'band';
  }

  const text = new Map<string, HTMLElement>();
  const sizes = new Map<HTMLElement, number>();
  let buttonSheen: HTMLElement | undefined;

  for (const layer of profile.text_layers) {
    if (recipientPanel && (layer.key === 'guest' || layer.key === 'invitation')) continue;
    const isButton = layer.key === 'button';
    if (isButton) {
      buttonSheen = doc.createElement('div');
      buttonSheen.className = 'v5-btn-sheen';
      buttonSheen.style.zIndex = '6';
      placeBox(buttonSheen, layer.box);
    }
    const element = doc.createElement(isButton ? 'button' : 'div');
    element.dataset.copyKey = layer.key;
    if (element instanceof win.HTMLButtonElement) element.type = 'button';
    if (element instanceof win.HTMLButtonElement) element.setAttribute('aria-label', layer.text || 'Mở thiệp');
    element.className = isButton ? 'v5-copy v5-open' : 'v5-copy';
    element.style.zIndex = isButton ? '7' : '6';
    element.style.setProperty('--v5-height', `${(layer.box[3] / width) * 100}cqw`);
    element.style.color = layer.color;
    // Use fonts with native precomposed Vietnamese glyphs so accents like Tuấn/Tiến never drift.
    element.style.fontFamily =
      layer.font === 'sans'
        ? '"Segoe UI", "Be Vietnam Pro", Arial, sans-serif'
        : layer.font === 'cjk'
          ? '"Noto Serif", "Microsoft YaHei", "Times New Roman", serif'
          : '"Times New Roman", "Noto Serif", "Palatino Linotype", serif';
    element.style.fontStyle = layer.font === 'italic' ? 'italic' : 'normal';
    element.style.fontWeight = layer.font === 'bold' ? 'bold' : 'normal';
    const label = doc.createElement('span');
    // Keep authored placeholders visible in static previews; live invitation/editor data replaces them below.
    label.textContent = layer.text;
    element.append(label);
    if (isButton && coverDesign) {
      const arrow = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arrow.setAttribute('viewBox', '0 0 24 24');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.classList.add('v5-arrow');
      const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M4 12h15m-6-6 6 6-6 6');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.5');
      arrow.append(path);
      element.append(arrow);
    }
    sizes.set(element, (layer.size / width) * 100);
    text.set(layer.key, label);
    if (profile.code === 'CL77' && (layer.key === 'title' || layer.key === 'small')) {
      element.style.letterSpacing = layer.key === 'title' ? '.09em' : '.16em';
    }
    placeBox(element, layer.box);
  }

  if (recipientPanel) {
    const recipient = doc.createElement('div');
    recipient.className = 'v5-recipient';
    const caption = doc.createElement('span');
    caption.className = 'v5-recipient-caption';
    caption.textContent = 'Trân trọng kính mời';
    const guest = doc.createElement('div');
    guest.dataset.copyKey = 'guest';
    guest.id = `v5-recipient-${profile.code}`;
    root.setAttribute('aria-describedby', guest.id);
    text.set('guest', guest);
    recipient.append(caption, guest);
    stage.append(recipient);
  }

  // Template-specific subtle ambient layer while cover rests closed.
  const atmosphere = doc.createElement('div');
  atmosphere.className = 'v5-atmosphere';
  paper.append(atmosphere);

  if (profile.effect === 'autumn') {
    const aura = doc.createElement('div');
    aura.className = 'v5-aura';
    aura.style.background = 'radial-gradient(circle at 75% 24%, rgba(255,219,150,.32), transparent 58%)';
    atmosphere.append(aura);
    const leafSpots = [
      { left: '42%', top: '8%', delay: '0s' },
      { left: '68%', top: '4%', delay: '2.4s' },
      { left: '84%', top: '12%', delay: '4.9s' },
    ];
    for (const spot of leafSpots) {
      const leaf = doc.createElement('span');
      leaf.className = 'v5-leaf';
      leaf.style.left = spot.left;
      leaf.style.top = spot.top;
      leaf.style.animationDelay = spot.delay;
      atmosphere.append(leaf);
    }
  } else if (profile.effect === 'doors') {
    const aura = doc.createElement('div');
    aura.className = 'v5-aura';
    aura.style.background = 'radial-gradient(circle at 50% 4%, rgba(236,198,128,.34), transparent 36%), radial-gradient(circle at 50% 34%, rgba(212,165,94,.16), transparent 60%)';
    atmosphere.append(aura);
  } else if (profile.effect === 'fold') {
    const aura = doc.createElement('div');
    aura.className = 'v5-aura';
    aura.style.background = 'linear-gradient(90deg, rgba(164,132,92,.08) 0%, transparent 17%, transparent 83%, rgba(164,132,92,.08) 100%)';
    atmosphere.append(aura);
  } else if (profile.effect === 'vellum') {
    const aura = doc.createElement('div');
    aura.className = 'v5-aura';
    aura.style.background = 'linear-gradient(125deg, rgba(255,255,255,.35) 0%, transparent 48%, rgba(255,244,232,.2) 100%)';
    atmosphere.append(aura);
    const motes = [
      { left: '24%', top: '28%', delay: '0.4s' },
      { left: '72%', top: '22%', delay: '2.2s' },
      { left: '62%', top: '48%', delay: '4.1s' },
    ];
    for (const m of motes) {
      const mote = doc.createElement('span');
      mote.className = 'v5-mote';
      mote.style.left = m.left;
      mote.style.top = m.top;
      mote.style.animationDelay = m.delay;
      atmosphere.append(mote);
    }
  } else if (profile.effect === 'ribbon') {
    const glint = doc.createElement('div');
    glint.className = 'v5-layer v5-ribbon-glint';
    glint.style.inset = '0';
    atmosphere.append(glint);
  } else if (profile.effect === 'tag') {
    decoration.style.transformOrigin = '19.7% 0%';
    decoration.classList.add('v5-tag-sway');
    const motifWrap = text.get('motif')?.parentElement;
    if (motifWrap) {
      motifWrap.style.transformOrigin = '50% -185%';
      motifWrap.classList.add('v5-tag-sway');
    }
  } else if (profile.effect === 'diptych') {
    const seal = doc.createElement('div');
    seal.className = 'v5-layer v5-seal-ring';
    Object.assign(seal.style, {
      left: '76%',
      top: '7.5%',
      width: '13.4%',
      height: '10.1%',
    });
    atmosphere.append(seal);
  }

  if (profile.gestureHint) {
    const hint = doc.createElement('div');
    hint.className = 'v5-hint';
    hint.textContent = profile.gestureHint;
    stage.append(hint);
  }

  const fit = () => {
    sizes.forEach((size, element) => {
      const label = element.firstElementChild;
      if (!label) return;
      element.style.fontSize = `${size}cqw`;
      let px = parseFloat(win.getComputedStyle(element).fontSize);
      while (px > 8 && (label.scrollHeight > element.clientHeight + 1 || label.scrollWidth > element.clientWidth + 1)) {
        px -= 0.5;
        element.style.fontSize = `${px}px`;
      }
    });
  };

  const update = (data: { bride?: string; groom?: string; date?: string; photo?: string; guest?: string }) => {
    for (const key of ['bride', 'groom', 'date'] as const) {
      const node = text.get(key);
      const value = data[key]?.trim();
      if (node && value) {
        const target = 'editorialCover' in profile ? node.firstElementChild || node : node;
        const dateValue = key === 'date' && 'dateLayout' in profile && profile.dateLayout === 'stacked' ? value.replace(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/, '$1\n$2\n$3') : value;
        target.textContent = key === 'groom' ? ('separateAmpersand' in profile ? value : `& ${value}`) : key === 'date' ? `${'datePrefix' in profile ? profile.datePrefix : 'Ngày cưới: '}${dateValue}` : value;
      }
    }
    const guestVal = data.guest?.normalize('NFC').replace(/\s+/g, ' ').trim() || 'Quý khách';
    const guestNode = text.get('guest');
    if (guestNode && data.guest !== undefined) ('editorialCover' in profile ? guestNode.firstElementChild || guestNode : guestNode).textContent = guestVal;

    // Guest/name-only updates must not reset an already edited photograph.
    // The bridge explicitly sends photo: undefined for an intentional reset.
    if (Object.prototype.hasOwnProperty.call(data, 'photo')) {
      let nextPhoto = originalPhoto;
      if (data.photo) {
        try {
          const url = new win.URL(data.photo, doc.baseURI);
          if (/^https?:$|^blob:$/.test(url.protocol) || /^data:image\//i.test(data.photo)) {
            nextPhoto = url.href;
          }
        } catch {
          // Keep the verified source photo when the override is invalid.
        }
      }
      if (requestedPhoto !== nextPhoto) {
        requestedPhoto = nextPhoto;
        photo.src = nextPhoto;
      }
    }
    fit();
  };

  const replay = doc.createElement('button');
  replay.type = 'button';
  replay.className = 'v5-replay';
  replay.hidden = true;
  replay.textContent = '↺ Xem lại bìa';
  doc.body.append(replay);

  const params = new win.URLSearchParams(win.location.search);
  const guestParams = [params];
  try {
    if (win.parent !== win) guestParams.push(new win.URLSearchParams(win.parent.location.search));
  } catch { /* Cross-origin embeds use their own explicit guest parameter. */ }
  const guestNode = text.get('guest');
  if (guestNode) {
    const guest = guestParams.flatMap(query => ['khach', 'guest', 'to'].map(key => query.get(key)?.normalize('NFC').replace(/\s+/g, ' ').trim())).find(Boolean);
    ('editorialCover' in profile ? guestNode.firstElementChild || guestNode : guestNode).textContent = guest || 'Quý khách';
  }

  let opening: symbol | undefined;
  let restoreEntryFocus = false;
  let animations: Animation[] = [];
  const temporaryNodes: Element[] = [];

  const clipLayer = (source: HTMLImageElement, clip: string, hinge: string, z = 8) => {
    const panel = source.cloneNode() as HTMLImageElement;
    panel.style.clipPath = clip;
    panel.style.transformOrigin = hinge;
    panel.style.zIndex = String(z);
    panel.dataset.v5Panel = hinge;
    source.after(panel);
    temporaryNodes.push(panel);
    return panel;
  };

  let previousOverflow = '';
  let canvasWasInert = false;
  const canvas = doc.getElementById('root-page-container');

  const lock = () => {
    previousOverflow = doc.documentElement.style.overflow;
    canvasWasInert = canvas?.inert ?? false;
    if (canvas) canvas.inert = true;
    doc.documentElement.style.overflow = 'hidden';
    doc.documentElement.dataset.v5Pending = 'true';
    doc.documentElement.dataset.clCoverOpen = 'false';
    replay.hidden = true;
  };

  const unlockScrollContainers = () => {
    doc.documentElement.style.overflow = previousOverflow;
    if (canvas) canvas.inert = canvasWasInert;
    doc.querySelectorAll<HTMLElement>('[data-autoscroll-root], [class*="customScroll"], .pc-content, #app-view-index').forEach(el => {
      if (el.style.overflowY === 'hidden') {
        el.style.overflowY = 'auto';
        el.style.touchAction = 'pan-y';
      }
    });
  };

  const finish = (allowReplay = true) => {
    if (root.hidden) return;
    const shouldMoveFocus = root.contains(doc.activeElement) || Boolean(coverDesign && restoreEntryFocus);
    restoreEntryFocus = false;
    opening = undefined;
    delete root.dataset.opening;
    paper.style.transform = '';
    root.hidden = true;
    animations.forEach(animation => animation.cancel());
    animations = [];
    temporaryNodes.splice(0).forEach(node => node.remove());
    paper.classList.remove('v5-split-opening');
    frame.style.removeProperty('visibility');
    frame.style.zIndex = '2';
    photoWrap.style.zIndex = '3';
    background.style.removeProperty('visibility');
    delete doc.documentElement.dataset.v5Pending;
    unlockScrollContainers();
    // Reveal the content for every cover profile; old scripts may have left
    // the canvas hidden or its scroll container locked behind their own opener.
    doc.querySelectorAll<HTMLElement>('#root-page-container,[data-video-preload="true"]').forEach(content => {
      content.style.display = 'block';
      content.style.visibility = 'visible';
    });
    doc.querySelectorAll<HTMLElement>('[data-autoscroll-root], [class*="customScroll"], .pc-content, #app-view-index').forEach(content => {
      content.style.setProperty('overflow-y', 'auto', 'important');
      content.style.setProperty('touch-action', 'pan-y', 'important');
    });
    doc.documentElement.dataset.clCoverOpen = 'true';
    replay.hidden = !allowReplay || params.get('open') === 'true';
    if (canvas && shouldMoveFocus) {
      canvas.tabIndex = -1;
      canvas.focus({ preventScroll: true });
    }
    doc.dispatchEvent(new win.CustomEvent('cl:cover-open'));
  };

  const open = async (immediate = false) => {
    if (immediate) {
      finish(false);
      return;
    }
    if (opening || root.hidden) return;
    restoreEntryFocus = root.contains(doc.activeElement);
    const currentOpening = Symbol();
    opening = currentOpening;
    root.dataset.opening = 'true';
    paper.style.transform = '';

    const audio = doc.querySelector('audio');
    if (audio?.paused && audio.dataset.clUserPaused !== 'true') {
      void audio.play().catch(() => {});
    }

    const reduced = isReducedMotion();
    if (profile.code === 'CL52' || profile.code === 'CL84' || coverDesign === 'garden-doors' || coverDesign === 'blush-fold' || coverDesign === 'print-reveal' || coverDesign === 'album-leaf' || coverDesign === 'atelier' || coverDesign === 'signature') {
      // Lay out the invitation before its cover fades, without starting guest
      // auto-scroll or a second opening event while the dialog is still active.
      doc.querySelectorAll<HTMLElement>('#root-page-container,[data-video-preload="true"]').forEach(content => {
        content.style.display = 'block';
        content.style.visibility = 'visible';
      });
      if (coverDesign === 'signature' && canvas) {
        // The cover is this entry's only entrance. Reveal just the initial
        // viewport under its inert cover, leaving later scroll reveals intact.
        canvas.querySelectorAll<HTMLElement>('[data-transition-key], [data-cl-animation-bound]').forEach(node => {
          const bounds = node.getBoundingClientRect();
          if (bounds.top >= win.innerHeight || bounds.bottom < 0) return;
          node.dataset.clStaticCover = 'true';
          node.dataset.revealed = '1';
          node.classList.add('is-revealed');
          node.style.setProperty('transition', 'none', 'important');
          node.style.setProperty('opacity', '1', 'important');
          node.style.setProperty('filter', 'none', 'important');
          node.style.setProperty('transform', node.style.getPropertyValue('--cl-rest-transform') || 'none', 'important');
        });
      }
    }
    if (deliberateQuartet && canvas) {
      // The first invitation viewport must be painted before its printed cover
      // moves. Background photos are as important here as ordinary img nodes.
      const urls = new Set<string>();
      const ready: Promise<unknown>[] = [doc.fonts.ready];
      canvas.querySelectorAll<HTMLElement>('*').forEach(node => {
        const bounds = node.getBoundingClientRect();
        if (!bounds.width || !bounds.height || bounds.top >= win.innerHeight || bounds.bottom <= 0) return;
        if (node instanceof win.HTMLImageElement) ready.push(node.decode().catch(() => {}));
        const background = win.getComputedStyle(node).backgroundImage;
        for (const match of background.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(match[1]);
      });
      urls.forEach(url => {
        const image = new win.Image();
        image.src = url;
        ready.push(image.decode().catch(() => {}));
      });
      await Promise.allSettled(ready);
      await new Promise<void>(resolve => win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve())));
      if (opening !== currentOpening) return;
    }
    const anim = (
      element: HTMLElement,
      keyframes: Keyframe[],
      duration: number,
      delay = 0,
      easing = 'cubic-bezier(.22,1,.36,1)',
    ) => {
      const a = element.animate(keyframes, { duration, delay, fill: 'forwards', easing });
      animations.push(a);
      return a;
    };

    const move = (element: HTMLElement, transform: string, duration: number, delay = 0, keepVisible = false) => {
      const frames: Keyframe[] = keepVisible
        ? [{ transform: 'none', opacity: 1 }, { transform, opacity: 1 }]
        : [{ transform: 'none', opacity: 1 }, { transform, opacity: 0 }];
      return anim(element, frames, duration, delay);
    };

    if (!reduced && typeof paper.animate === 'function') {
      const coverPhoto = photoWrap.getBoundingClientRect();
      const hero = profile.photoNodes
        .map(id => doc.querySelector(`[data-node-id="${id}"]`))
        .map(node => node?.getBoundingClientRect())
        .find(
          rect =>
            rect &&
            rect.width > 0 &&
            rect.height > 0 &&
            rect.top >= 0 &&
            rect.top < win.innerHeight * 0.72 &&
            rect.bottom <= win.innerHeight * 1.05,
        );

      const moveIntoHero = (fallback: string, duration: number, delay = 0) => {
        if (!hero || !coverPhoto.width || !coverPhoto.height) {
          move(photoWrap, fallback, duration, delay, true);
          return;
        }
        const scale = Math.min(hero.width / coverPhoto.width, hero.height / coverPhoto.height);
        const dx = hero.left + hero.width / 2 - coverPhoto.left - coverPhoto.width / 2;
        const dy = hero.top + hero.height / 2 - coverPhoto.top - coverPhoto.height / 2;
        move(photoWrap, `translate(${dx}px, ${dy}px) scale(${scale})`, duration, delay, true);
      };

      const movingLabels = new Set<HTMLElement>();
      const moveLabel = (key: string, transform: string, duration: number, delay = 0, keepVisible = true) => {
        const element = text.get(key)?.parentElement;
        if (!element) return;
        movingLabels.add(element);
        move(element, transform, duration, delay, keepVisible);
      };

      const hideLayer = (key: string, dy = 10, duration = 240, delay = 0) => {
        const element = text.get(key)?.parentElement;
        if (!element || movingLabels.has(element)) return;
        movingLabels.add(element);
        move(element, `translateY(${dy}px)`, duration, delay, false);
      };

      let totalDuration = 1140;

      switch ('editorialCover' in profile ? 'editorial' : profile.effect) {
        case 'editorial': {
          totalDuration = 1160;
          if (coverDesign === 'signature' && 'signatureOpening' in profile) {
            totalDuration = 880;
            const motion = profile.signatureOpening;
            anim(root, [{ backgroundColor: backdrop }, { backgroundColor: 'transparent' }], 240);
            const secondary = paper.querySelector<HTMLElement>('.v5-secondary-photo');
            if (motion === 'print-composition' && 'printOpening' in profile) {
              const config = profile.printOpening;
              if (config.kind === 'sheet' && 'transform' in config) {
                paper.style.transformOrigin = config.origin;
                anim(paper, [{ transform: 'none', opacity: 1 }, { transform: config.transform, opacity: config.transform.includes('perspective') ? 0 : 1 }], 850);
              } else if (config.kind === 'wipe' && 'clip' in config) {
                anim(paper, [{ clipPath: 'startClip' in config ? config.startClip : 'inset(0)' }, { clipPath: config.clip }], 820);
              } else if ('split' in config) {
                const printed = paper.cloneNode(true) as HTMLElement;
                for (let i = 0; i < config.count; i++) {
                  const wing = doc.createElement('div');
                  wing.dataset.v5Wing = String(i);
                  wing.inert = true;
                  wing.setAttribute('aria-hidden', 'true');
                  Object.assign(wing.style, { position: 'absolute', inset: '0', zIndex: '15', pointerEvents: 'none' });
                  const copy = printed.cloneNode(true) as HTMLElement;
                  const before = 'splitAt' in config && config.count === 2 ? (i === 0 ? 0 : config.splitAt) : i * 100 / config.count;
                  const after = 'splitAt' in config && config.count === 2 ? (i === 0 ? 100 - config.splitAt : 0) : 100 - (i + 1) * 100 / config.count;
                  const clip = config.split === 'diagonal'
                    ? (i ? 'polygon(100% 0,100% 100%,0 100%)' : 'polygon(0 0,100% 0,0 100%)')
                    : config.split === 'y' ? `inset(${before}% 0 ${after}% 0)` : `inset(0 ${after}% 0 ${before}%)`;
                  Object.assign(copy.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', margin: '0', transform: 'none', clipPath: clip, boxShadow: 'none' });
                  wing.append(copy);
                  paper.append(wing);
                  temporaryNodes.push(wing);
                  const direction = i < config.count / 2 ? -1 : 1;
                  const distance = config.distance * direction;
                  const transform = config.split === 'diagonal'
                    ? `translate(${distance}%,${distance * .5}%) rotate(${config.angle * direction}deg)`
                    : config.split === 'y' ? `translateY(${distance}%)` : `translateX(${distance}%) rotate(${config.angle * direction}deg)`;
                  anim(wing, [{ transform: 'none' }, { transform }], 780, i * 40);
                }
                paper.classList.add('v5-split-opening');
                anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
              }
              break;
            }
            if (motion === 'sash-slide' || motion === 'portrait-cross-slide' || motion === 'portrait-fold') {
              // Move the complete printed sheet. Moving its photos separately
              // left the generic paper surface visible as a blank white card.
              paper.style.transformOrigin = 'left center';
              if (motion === 'sash-slide') {
                anim(paper, [{ transform: 'none' }, { transform: 'translateX(-120%) rotate(-3deg)' }], 820);
              } else if (motion === 'portrait-cross-slide') {
                anim(paper, [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 100% 0)' }], 820);
              } else {
                anim(paper, [{ transform: 'none', opacity: 1 }, { transform: 'perspective(1200px) rotateY(-100deg) translateX(-12%)', opacity: 0 }], 850);
              }
              break;
            }
            if (motion === 'round-aperture' || motion === 'oval-reveal') {
              const oval = motion === 'oval-reveal';
              anim(photoWrap, [{ transform: 'none', borderRadius: oval ? '50%' : '50%' }, { transform: oval ? 'scale(1.85,1.3)' : 'scale(1.9)', borderRadius: '0' }], 760);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 420, 100);
              for (const key of ['title', 'ampersand']) hideLayer(key, 10, 260);
              anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
              break;
            }
            if (motion === 'sunset-ticket') {
              move(photoWrap, 'translateY(-9%) scale(1.025)', 820);
              for (const key of ['title', 'bride', 'ampersand', 'groom', 'date']) moveLabel(key, 'translateY(28cqw)', 580);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 240);
              break;
            }
            if (motion === 'paired-portraits' || motion === 'photo-exchange') {
              const exchange = motion === 'photo-exchange';
              move(photoWrap, exchange ? 'translateX(-130%) rotate(-5deg)' : 'translate(-100%,-20%) rotate(-12deg)', 760);
              if (secondary) move(secondary, exchange ? 'translateX(130%) rotate(5deg)' : 'translate(100%,20%) rotate(12deg)', 760, 100);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 540, 180);
              break;
            }
            if (motion === 'sash-release') {
              move(photoWrap, 'perspective(1200px) rotateY(-65deg) translateX(-65%)', 850);
              for (const key of ['bride', 'groom', 'ampersand']) moveLabel(key, 'translateX(105cqw)', 540);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 480, 240);
              break;
            }
            if (motion === 'diagonal-peel' || motion === 'stamp-lift') {
              anim(paper, motion === 'stamp-lift'
                ? [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-12%) rotate(-4deg)', opacity: 1, offset: .4 }, { transform: 'translateY(-115%) rotate(-10deg)', opacity: 0 }]
                : [{ clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' }, { clipPath: 'polygon(100% 0,100% 0,100% 0,100% 0)' }], 860);
              break;
            }
            // Printed panels preserve the real typography, extra portraits and
            // crop. The copies are inert and finish() removes them on every exit.
            const printed = paper.cloneNode(true) as HTMLElement;
            const seal = motion === 'seal-quadrants';
            const fold = motion === 'letter-unfold';
            const count = seal ? 4 : 2;
            for (let i = 0; i < count; i++) {
              const second = i % 2 === 1;
              const wing = doc.createElement('div');
              wing.dataset.v5Wing = String(i);
              wing.inert = true;
              wing.setAttribute('aria-hidden', 'true');
              Object.assign(wing.style, { position: 'absolute', inset: '0', zIndex: '15', pointerEvents: 'none', transformOrigin: fold ? (second ? 'center bottom' : 'center top') : (second ? 'right center' : 'left center') });
              const copy = printed.cloneNode(true) as HTMLElement;
              const clip = seal
                ? [`inset(0 50% 50% 0)`, `inset(0 0 50% 50%)`, `inset(50% 50% 0 0)`, `inset(50% 0 0 50%)`][i]
                : fold ? (second ? 'inset(50% 0 0)' : 'inset(0 0 50%)') : (second ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)');
              Object.assign(copy.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', margin: '0', transform: 'none', clipPath: clip, boxShadow: 'none' });
              wing.append(copy);
              paper.append(wing);
              temporaryNodes.push(wing);
              const transform = seal ? `translate(${second ? '' : '-'}90%,${i < 2 ? '-' : ''}90%) rotate(${second ? '' : '-'}8deg)`
                : fold ? `perspective(1200px) rotateX(${second ? '' : '-'}110deg)`
                : motion === 'chapel-fold' || motion === 'portrait-diptych-fold' ? `perspective(1200px) rotateY(${second ? '' : '-'}105deg) translateX(${second ? '' : '-'}18%)`
                : `translateX(${second ? '' : '-'}110%) scaleX(.85)`;
              anim(wing, [{ transform: 'none', opacity: 1 }, { transform, opacity: fold || motion === 'chapel-fold' || motion === 'portrait-diptych-fold' ? 0 : 1 }], 780, i * (seal ? 25 : 70));
            }
            paper.classList.add('v5-split-opening');
            anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
            break;
          }
          if (coverDesign === 'atelier' && 'atelierOpening' in profile) {
            totalDuration = 900;
            anim(root, [{ backgroundColor: backdrop }, { backgroundColor: 'transparent' }], 260);
            const style = profile.atelierOpening;
            if (style === 'photo-bloom') {
              const scale = Math.max(win.innerWidth / coverPhoto.width, win.innerHeight / coverPhoto.height);
              const x = win.innerWidth / 2 - (coverPhoto.left + coverPhoto.width / 2);
              const y = win.innerHeight / 2 - (coverPhoto.top + coverPhoto.height / 2);
              anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 340);
              anim(photoWrap, [{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(${scale})` }], 820);
              hideLayer('title', 10, 240);
              hideLayer('ampersand', 10, 240);
              break;
            }
            if (style === 'lift' || style === 'curtain-up' || style === 'side-slip') {
              const target = style === 'side-slip' ? 'translateX(120%) rotate(5deg)' : 'translateY(-115%)';
              anim(paper, [{ transform: 'none' }, { transform: target }], totalDuration);
              break;
            }
            // Split actual printed layers, including the live names and photo crop.
            // Both copies remain inert; finish() removes them before handing over.
            const printed = paper.cloneNode(true) as HTMLElement;
            const horizontal = style === 'type-part' || style === 'ribbon-cut';
            for (const second of [false, true]) {
              const wing = doc.createElement('div');
              wing.dataset.v5Wing = String(second);
              wing.inert = true;
              wing.setAttribute('aria-hidden', 'true');
              Object.assign(wing.style, { position: 'absolute', inset: '0', zIndex: '15', pointerEvents: 'none', overflow: 'visible' });
              const copy = printed.cloneNode(true) as HTMLElement;
              Object.assign(copy.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', margin: '0', transform: 'none', boxShadow: 'none', clipPath: horizontal ? (second ? 'inset(50% 0 0)' : 'inset(0 0 50%)') : (second ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)') });
              wing.append(copy);
              paper.append(wing);
              temporaryNodes.push(wing);
              wing.style.transformOrigin = second ? 'right center' : 'left center';
              const end = style === 'gate'
                ? `perspective(1100px) rotateY(${second ? '' : '-'}100deg)`
                : style === 'duet'
                  ? `translate(${second ? '' : '-'}105%,${second ? '-' : ''}12%) rotate(${second ? '' : '-'}8deg)`
                  : horizontal ? `translateY(${second ? '' : '-'}115%)` : `translateX(${second ? '' : '-'}115%)`;
              anim(wing, [{ transform: 'none', opacity: 1 }, { transform: end, opacity: style === 'gate' ? 0 : 1 }], 820, second ? 80 : 0);
            }
            paper.classList.add('v5-split-opening');
            anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
            break;
          }
          if (coverDesign === 'garden-doors' || coverDesign === 'blush-fold') {
            // Let the real invitation show through the opening wings. Keep it
            // inert and its entrance paused until finish() hands over control.
            anim(root, [{ backgroundColor: backdrop }, { backgroundColor: 'transparent' }], 260, 0);
          }
          if (coverDesign === 'envelope') {
            const flap = materialLayers.get('flap');
            const pocket = materialLayers.get('pocket');
            if (flap) anim(flap, [{ transform: 'rotateX(0deg)', opacity: 1 }, { transform: 'rotateX(-165deg)', opacity: 0 }], 380, 0);
            if (pocket) move(pocket, 'translateY(75%)', 680, 280);
            move(photoWrap, 'translateY(-35%)', 720, 240);
            for (const key of ['title', 'bride', 'ampersand', 'groom']) moveLabel(key, 'translateY(-32cqw)', 720, 240);
            for (const key of ['date', 'invitation', 'guest']) moveLabel(key, 'translateY(40cqw)', 680, 280);
            anim(background, [{ opacity: 1 }, { opacity: 0 }], 380, 680);
            break;
          }
          if (coverDesign === 'album-leaf') {
            totalDuration = 880;
            anim(root, [{ backgroundColor: backdrop }, { backgroundColor: 'transparent' }], 320);
            const openingStyle = 'albumOpening' in profile ? profile.albumOpening : undefined;
            if (openingStyle === 'letter-rise') {
              anim(paper, [
                { transform: 'translateY(0)', opacity: 1 },
                { transform: 'translateY(-22%)', opacity: 1, offset: .46 },
                { transform: 'translateY(-115%)', opacity: 0 },
              ], totalDuration);
              break;
            }
            if (openingStyle === 'floral-slide') {
              const strip = clipLayer(background, 'inset(0 0 0 77.67%)', 'right center');
              anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
              anim(strip, [{ transform: 'translateX(0)' }, { transform: 'translateX(30%)' }], 640);
              anim(strip, [{ opacity: 1 }, { opacity: 0 }], 320, 390);
              anim(background, [{ clipPath: 'inset(0 22.33% 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], 760, 75);
              hideLayer('title', -10, 260);
              hideLayer('ampersand', -10, 260);
              break;
            }
            if (openingStyle === 'portrait-expand' && coverPhoto.width && coverPhoto.height) {
              const scale = Math.max(win.innerWidth / coverPhoto.width, win.innerHeight / coverPhoto.height);
              const x = win.innerWidth / 2 - (coverPhoto.left + coverPhoto.width / 2);
              const y = win.innerHeight / 2 - (coverPhoto.top + coverPhoto.height / 2);
              hideLayer('title', -12, 230);
              hideLayer('ampersand', 10, 230);
              anim(paper, [{ backgroundColor: 'transparent', boxShadow: 'none' }, { backgroundColor: 'transparent', boxShadow: 'none' }], totalDuration);
              anim(background, [{ opacity: 1 }, { opacity: 0 }], 340);
              anim(photoWrap, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${scale})` }], 730, 75);
              break;
            }
            anim(paper, [
              { transform: 'translateX(0) rotate(0)', opacity: 1 },
              { transform: 'translateX(-27%) rotate(-6deg)', opacity: 1, offset: .64 },
              { transform: 'translateX(-112%) rotate(-12deg)', opacity: 0 },
            ], totalDuration);
            break;
          }
          if (coverDesign === 'paper-window') {
            const bounds = paper.getBoundingClientRect();
            const scale = Math.max(win.innerWidth / bounds.width, win.innerHeight / bounds.height);
            for (const key of ['title', 'ampersand']) hideLayer(key, 8, 200);
            anim(photoWrap, [
              { clipPath: 'var(--v5-aperture)' },
              { clipPath: 'polygon(0% 0%, 65% 0%, 100% 0%, 100% 100%, 0% 100%)' },
            ], 720, 100);
            anim(paper, [{ transform: 'scale(1)' }, { transform: `scale(${scale})` }], 540, 280);
            totalDuration = 1180;
            break;
          }
          if (coverDesign === 'print-reveal' && 'printRevealDirection' in profile) {
            const clips: Record<string, string> = {
              right: 'inset(0 0 0 100%)',
              left: 'inset(0 100% 0 0)',
              up: 'inset(0 0 100% 0)',
              down: 'inset(100% 0 0 0)',
            };
            totalDuration = 820;
            anim(paper, [{ clipPath: 'inset(0)' }, { clipPath: clips[profile.printRevealDirection] }], totalDuration);
            anim(root, [{ backgroundColor: backdrop }, { backgroundColor: 'transparent' }], 300);
            break;
          }
          if (coverDesign === 'sea-frame') {
            totalDuration = 1000;
            anim(photoWrap, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'translateY(-5%) scale(1.07)', opacity: 1 }], 900, 0);
            for (const key of ['title', 'bride', 'ampersand', 'groom']) moveLabel(key, 'translateY(-8cqw)', 380, 0);
            for (const key of ['date', 'invitation', 'guest']) moveLabel(key, 'translateY(12cqw)', 500, 100);
            anim(background, [{ opacity: 1 }, { opacity: 0 }], 500, 300);
            break;
          }
          if (coverDesign === 'arch-vellum') {
            totalDuration = 1080;
            const vellum = materialLayers.get('vellum');
            if (vellum) anim(vellum, [{ transform: 'translateY(0) rotateX(0deg)', opacity: 1 }, { transform: 'translateY(-110%) rotateX(9deg)', opacity: 0 }], 760, 0);
            anim(photoWrap, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], 820, 140);
            for (const key of ['title', 'bride', 'ampersand', 'groom']) moveLabel(key, 'translateY(-4cqw)', 420, 360);
            anim(background, [{ opacity: 1 }, { opacity: 0 }], 300, 680);
            break;
          }
          if (coverDesign === 'blush-fold') {
            const band = materialLayers.get('band');
            if (band) {
              anim(band, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(105%)', opacity: 0 }], 380, 0);
            }
          }
          // A printed copy on each physical wing preserves current text and crop.
          // Copies are inert and removed by finish(), including after replay.
          totalDuration = coverDesign === 'blush-fold' ? 1360 : 980;
          const printed = paper.cloneNode(true) as HTMLElement;
          Object.assign(printed.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', transform: 'none', boxShadow: 'none', margin: '0' });
          printed.querySelector('[data-v5-material="band"]')?.remove();
          for (let side = 0; side < 2; side++) {
            const wing = doc.createElement('div');
            wing.dataset.v5Wing = String(side);
            wing.setAttribute('aria-hidden', 'true');
            wing.inert = true;
            Object.assign(wing.style, { position: 'absolute', inset: '0', zIndex: '12', pointerEvents: 'none', transformOrigin: side ? 'right center' : 'left center', backfaceVisibility: 'hidden' });
            const print = printed.cloneNode(true) as HTMLElement;
            print.style.clipPath = side ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)';
            wing.append(print);
            paper.append(wing);
            temporaryNodes.push(wing);
            if (coverDesign === 'garden-doors') {
              anim(wing, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${side ? 54 : -54}%)`, opacity: .9, offset: .8 }, { transform: `translateX(${side ? 62 : -62}%)`, opacity: 0 }], 840, 0);
            } else {
              anim(wing, [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: `rotateY(${side ? 52 : -52}deg)`, opacity: 1, offset: .55 }, { transform: `rotateY(${side ? 98 : -98}deg)`, opacity: 0 }], 720, 380 + (side ? 120 : 0));
            }
          }
          paper.classList.add('v5-split-opening');
          break;
        }
        case 'autumn': {
          // Stage 1: Left ivory panel hinges open cleanly around left spine -> Stage 2: Sunlit autumn portrait performs Camera Dolly-In
          totalDuration = 1160;
          frame.style.transformOrigin = 'left center';
          anim(frame, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(-64deg) translateX(-4%)', opacity: 0.96, offset: 0.55 },
            { transform: 'rotateY(-96deg) translateX(-12%)', opacity: 0, offset: 1 },
          ], 920, 40);
          move(decoration, 'translateX(-18%) rotateY(-38deg)', 760, 40, false);
          for (const key of ['motif', 'title', 'subtitle', 'small']) {
            moveLabel(key, 'translateX(-34cqw) rotateY(-56deg)', 780, 40, false);
          }
          const shadow = doc.createElement('div');
          shadow.className = 'v5-shadow-flap';
          shadow.style.clipPath = 'inset(0 54% 0 0)';
          shadow.style.zIndex = '4';
          paper.append(shadow);
          temporaryNodes.push(shadow);
          anim(shadow, [{ opacity: 0 }, { opacity: 0.52 }, { opacity: 0 }], 860, 80);
          anim(photoWrap, [
            { transform: 'scale(1) translateZ(0px)' },
            { transform: 'scale(1.18) translateZ(56px)' },
          ], 940, 160, 'cubic-bezier(.16,1,.3,1)');
          anim(background, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.04)', opacity: 0 }], 360, 780);
          break;
        }

        case 'doors': {
          if (profile.code === 'CL17') {
            totalDuration = 860;
            const left = clipLayer(frame, 'inset(0 50% 0 0)', 'center', 8);
            const right = clipLayer(frame, 'inset(0 0 0 50%)', 'center', 8);
            frame.style.visibility = 'hidden';
            move(left, 'translateX(-52%)', 740, 40);
            move(right, 'translateX(52%)', 740, 40);
            moveLabel('title', 'translateY(-8px)', 240, 0, false);
            anim(background, [{ opacity: 1 }, { opacity: 0 }], 260, 580);
            break;
          }
          // Stage 1: Gold center seam flare -> Stage 2: Twin crimson + gold palace doors swing open symmetrically in 3D -> Stage 3: Portrait glides into hero
          totalDuration = 1200;
          const seam = doc.createElement('div');
          seam.className = 'v5-seam-glow';
          seam.style.zIndex = '9';
          paper.append(seam);
          temporaryNodes.push(seam);
          anim(seam, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 560, 0);

          const doorLeft = doc.createElement('div');
          doorLeft.className = 'v5-door-wing';
          doorLeft.style.left = '0';
          doorLeft.style.transformOrigin = 'left center';
          doorLeft.style.zIndex = '7';
          paper.append(doorLeft);
          temporaryNodes.push(doorLeft);

          const doorRight = doc.createElement('div');
          doorRight.className = 'v5-door-wing';
          doorRight.style.right = '0';
          doorRight.style.transformOrigin = 'right center';
          doorRight.style.zIndex = '7';
          paper.append(doorRight);
          temporaryNodes.push(doorRight);

          const frameLeft = clipLayer(frame, 'inset(0 50% 0 0)', 'left center', 8);
          const frameRight = clipLayer(frame, 'inset(0 0 0 50%)', 'right center', 8);
          frame.style.visibility = 'hidden';

          anim(doorLeft, [
            { transform: 'rotateY(-6deg)', opacity: 0, offset: 0 },
            { transform: 'rotateY(-46deg)', opacity: 0.92, offset: 0.42 },
            { transform: 'rotateY(-92deg)', opacity: 0, offset: 1 },
          ], 900, 60);
          anim(doorRight, [
            { transform: 'rotateY(6deg)', opacity: 0, offset: 0 },
            { transform: 'rotateY(46deg)', opacity: 0.92, offset: 0.42 },
            { transform: 'rotateY(92deg)', opacity: 0, offset: 1 },
          ], 900, 60);
          anim(frameLeft, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(-48deg)', opacity: 1, offset: 0.45 },
            { transform: 'rotateY(-92deg)', opacity: 0, offset: 1 },
          ], 900, 60);
          anim(frameRight, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(48deg)', opacity: 1, offset: 0.45 },
            { transform: 'rotateY(92deg)', opacity: 0, offset: 1 },
          ], 900, 60);

          anim(decoration, [{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(1.3)' }], 380, 60);
          moveLabel('motif', 'scale(1.15) translateY(-10px)', 400, 0, false);
          moveLabel('title', 'translateY(-14px)', 400, 40, false);
          photoWrap.style.zIndex = '6';
          moveIntoHero('scale(1.12) translateY(-2cqw)', 840, 220);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 360, 820);
          break;
        }

        case 'fold': {
          // Stage 1: Left & Right 17% angled wing flaps unfold symmetrically -> Stage 2: Center studio card + portrait rise forward
          totalDuration = 1160;
          const leftWing = clipLayer(frame, 'inset(0 83% 0 0)', '17% center', 8);
          const rightWing = clipLayer(frame, 'inset(0 0 0 83%)', '83% center', 8);
          const centerCard = clipLayer(frame, 'inset(0 17%)', 'center', 2);
          if (profile.code === 'CL84') centerCard.style.visibility = 'hidden';
          frame.style.visibility = 'hidden';

          anim(leftWing, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(-58deg)', opacity: 1, offset: 0.5 },
            { transform: 'rotateY(-104deg)', opacity: 0.2, offset: 1 },
          ], 820, 40);
          anim(rightWing, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(58deg)', opacity: 1, offset: 0.5 },
            { transform: 'rotateY(104deg)', opacity: 0.2, offset: 1 },
          ], 820, 40);
          move(centerCard, 'translateY(-7cqw) scale(1.06)', 760, 220, profile.code !== 'CL84');
          move(photoWrap, 'translateY(-7cqw) scale(1.06)', 760, 220, true);
          moveLabel('motif', 'translateY(-10cqw) scale(1.08)', 460, 40, false);
          moveLabel('title', 'translateY(-8cqw)', 460, 70, false);
          moveLabel('small', 'translateY(-6cqw)', 400, 70, false);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 360, 780);
          break;
        }

        case 'vellum': {
          // Stage 1: Left angled vellum curls & peels upward -> Stage 2: White-matted bouquet portrait floats toward center
          totalDuration = 1160;
          decoration.style.transformOrigin = 'top center';
          anim(decoration, [
            { transform: 'rotateX(0deg) translateY(0%)', opacity: 1, offset: 0 },
            { transform: 'rotateX(22deg) translateY(-48%)', opacity: 0.92, offset: 0.45 },
            { transform: 'rotateX(30deg) translateY(-108%) scale(.98)', opacity: 0, offset: 1 },
          ], 820, 40);
          for (const key of ['title', 'subtitle', 'motif']) {
            moveLabel(key, 'rotateX(24deg) translateY(-56cqw)', 680, 40, false);
          }
          anim(frame, [
            { transform: 'translate(0,0) scale(1)' },
            { transform: 'translate(-7cqw, -4cqw) scale(1.08)' },
          ], 820, 200);
          anim(photoWrap, [
            { transform: 'translate(0,0) scale(1)' },
            { transform: 'translate(-7cqw, -4cqw) scale(1.08)' },
          ], 820, 200);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 380, 760);
          break;
        }

        case 'ribbon': {
          // Stage 1: Twin crimson border ribbons glide outward gracefully -> Stage 2: Love header rises & couple photo steps forward
          totalDuration = 1160;
          const leftRibbon = clipLayer(frame, 'inset(0 50% 0 0)', 'left center', 8);
          const rightRibbon = clipLayer(frame, 'inset(0 0 0 50%)', 'right center', 8);
          frame.style.visibility = 'hidden';

          move(decoration, 'scaleX(1.55)', 460, 0, false);
          anim(leftRibbon, [
            { transform: 'translateX(0%)', opacity: 1, offset: 0 },
            { transform: 'translateX(-12%)', opacity: 1, offset: 0.45 },
            { transform: 'translateX(-105%)', opacity: 0, offset: 1 },
          ], 820, 60);
          anim(rightRibbon, [
            { transform: 'translateX(0%)', opacity: 1, offset: 0 },
            { transform: 'translateX(12%)', opacity: 1, offset: 0.45 },
            { transform: 'translateX(105%)', opacity: 0, offset: 1 },
          ], 820, 60);
          moveLabel('title', 'translateY(-10cqw) scale(1.04)', 520, 60, false);
          moveLabel('small', 'translateY(-8cqw)', 480, 80, false);
          anim(photoWrap, [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-3cqw) scale(1.11)' },
          ], 840, 200);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 380, 760);
          break;
        }

        case 'tag': {
          // Stage 1: Playful downward tug on hanging crimson Hỷ tag -> Stage 2: Tag glides up out of frame -> Stage 3: Ballgown portrait glides to center
          totalDuration = 1220;
          anim(decoration, [
            { transform: 'translateY(0)', opacity: 1, offset: 0 },
            { transform: 'translateY(3.4cqw) rotate(1.4deg)', opacity: 1, offset: 0.24 },
            { transform: 'translateY(-34%) rotate(-1.5deg)', opacity: 0.96, offset: 0.52 },
            { transform: 'translateY(-112%) rotate(-2deg)', opacity: 0, offset: 1 },
          ], 860, 0);
          const motifEl = text.get('motif')?.parentElement;
          if (motifEl) {
            movingLabels.add(motifEl);
            anim(motifEl, [
              { transform: 'translateY(0)', opacity: 1, offset: 0 },
              { transform: 'translateY(3.4cqw) rotate(1.4deg)', opacity: 1, offset: 0.24 },
              { transform: 'translateY(-28cqw)', opacity: 0.96, offset: 0.52 },
              { transform: 'translateY(-95cqw)', opacity: 0, offset: 1 },
            ], 820, 0);
          }
          anim(frame, [
            { transform: 'translateX(0) scale(1)' },
            { transform: 'translateX(-6cqw) scale(1.08)' },
          ], 820, 220);
          anim(photoWrap, [
            { transform: 'translateX(0) scale(1)' },
            { transform: 'translateX(-6cqw) scale(1.08)' },
          ], 820, 220);
          moveLabel('title', 'translateX(-18cqw)', 540, 120, false);
          moveLabel('subtitle', 'translateX(-18cqw)', 540, 140, false);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 380, 800);
          break;
        }

        case 'diptych': {
          // Stage 1: Gold Hỷ seal rotates & unlocks -> Stage 2: Right burgundy diptych panel swings open -> Stage 3: Portrait steps forward warmly
          totalDuration = 1200;
          decoration.style.transformOrigin = '82.7% 12.9%';
          anim(decoration, [
            { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0 },
            { transform: 'scale(1.08) rotate(14deg)', opacity: 1, offset: 0.28 },
            { transform: 'translateX(38cqw) rotate(22deg)', opacity: 0, offset: 1 },
          ], 820, 0);
          const motifEl = text.get('motif')?.parentElement;
          if (motifEl) {
            movingLabels.add(motifEl);
            anim(motifEl, [
              { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0 },
              { transform: 'scale(1.12) rotate(14deg)', opacity: 1, offset: 0.28 },
              { transform: 'translateX(38cqw)', opacity: 0, offset: 1 },
            ], 780, 0);
          }
          frame.style.transformOrigin = 'right center';
          frame.style.zIndex = '6';
          anim(frame, [
            { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
            { transform: 'rotateY(54deg)', opacity: 0.96, offset: 0.48 },
            { transform: 'rotateY(98deg)', opacity: 0, offset: 1 },
          ], 860, 120);
          for (const key of ['title', 'subtitle']) {
            moveLabel(key, 'translateX(34cqw) rotateY(42deg)', 680, 140, false);
          }
          anim(photoWrap, [
            { transform: 'translateX(0) scale(1)' },
            { transform: 'translateX(10cqw) scale(1.08)' },
          ], 840, 180);
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 460, 260);
          break;
        }

        case 'album': {
          // Couture keepsake: the complete cover turns around its bound left spine.
          totalDuration = 1120;
          const albumCover = clipLayer(background, 'inset(0)', 'left center', 9);
          albumCover.style.backfaceVisibility = 'hidden';
          albumCover.style.filter = 'drop-shadow(16px 8px 18px rgba(74,49,28,.24))';
          anim(albumCover, [
            { transform: 'rotateY(0deg)', opacity: 1, filter: 'drop-shadow(16px 8px 18px rgba(74,49,28,.24))' },
            { transform: 'rotateY(-62deg) translateX(-2%)', opacity: 1, filter: 'drop-shadow(28px 12px 22px rgba(74,49,28,.3))', offset: .62 },
            { transform: 'rotateY(-104deg) translateX(-8%)', opacity: 0, filter: 'drop-shadow(8px 4px 10px rgba(74,49,28,.12))' },
          ], 900, 40);
          for (const key of ['title', 'bride', 'groom', 'date', 'invitation', 'guest']) {
            moveLabel(key, 'translateX(-25cqw) rotateY(-66deg)', 760, 60, false);
          }
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 340, 760);
          break;
        }

        case 'blush-envelope': {
          // Blush letter: the bow relaxes first, then the triangular envelope flap lifts.
          totalDuration = 1220;
          const flap = clipLayer(background, 'polygon(0 0,100% 0,50% 54%)', 'center top', 9);
          flap.style.backfaceVisibility = 'hidden';
          flap.style.filter = 'drop-shadow(0 12px 14px rgba(118,63,76,.18))';
          const bowBand = clipLayer(background, 'inset(59% 0 25% 0)', 'center', 10);
          anim(bowBand, [
            { transform: 'scaleX(1)', opacity: 1 },
            { transform: 'scaleX(1.08)', opacity: .96, offset: .28 },
            { transform: 'scaleX(.72) translateY(11cqw)', opacity: 0 },
          ], 620, 0);
          anim(flap, [
            { transform: 'rotateX(0deg)', opacity: 1 },
            { transform: 'rotateX(44deg)', opacity: 1, offset: .5 },
            { transform: 'rotateX(106deg) translateY(-7%)', opacity: 0 },
          ], 880, 220);
          for (const key of ['title', 'bride', 'groom', 'date']) {
            moveLabel(key, 'translateY(-22cqw) rotateX(38deg)', 700, 220, false);
          }
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 360, 820);
          break;
        }

        case 'rose-seal': {
          // Trace the artwork's curved right flap, including its printed seal
          // and ribbon tail. Release that flap around the right fold first;
          // the remaining printed cover follows around its left binding.
          totalDuration = 1080;
          const svgNS = 'http://www.w3.org/2000/svg';
          const masks = doc.createElementNS(svgNS, 'svg');
          masks.setAttribute('width', '0');
          masks.setAttribute('height', '0');
          masks.setAttribute('aria-hidden', 'true');
          masks.style.position = 'absolute';
          const crease = 'M .985 .009 C .82 .016 .65 .177 .654 .373 L .658 .424 C .61 .425 .585 .459 .595 .493 L .608 .528 L .565 .735 L .657 .681 L .69 .541 C .72 .61 .79 .66 .87 .711 C 1.04 .817 1.04 .92 .762 .989 L .987 .989 L .987 .009 Z';
          for (const right of [false, true]) {
            const clip = doc.createElementNS(svgNS, 'clipPath');
            clip.id = `v5-cl52-${right ? 'flap' : 'body'}`;
            clip.setAttribute('clipPathUnits', 'objectBoundingBox');
            const path = doc.createElementNS(svgNS, 'path');
            path.setAttribute('d', right ? crease : `M 0 0 H 1 V 1 H 0 Z ${crease}`);
            path.setAttribute('clip-rule', 'evenodd');
            clip.append(path);
            masks.append(clip);
          }
          root.append(masks);
          temporaryNodes.push(masks);
          const printedCover = paper.cloneNode(true) as HTMLElement;
          Object.assign(printedCover.style, {
            position: 'absolute', inset: '0', width: '100%', height: '100%',
            transform: 'none', transformStyle: 'flat', boxShadow: 'none', margin: '0',
          });
          for (const right of [false, true]) {
            const wing = doc.createElement('div');
            wing.dataset.v5Wing = right ? 'right' : 'left';
            wing.setAttribute('aria-hidden', 'true');
            wing.inert = true;
            Object.assign(wing.style, {
              position: 'absolute', inset: '0', zIndex: '12', pointerEvents: 'none',
              transformOrigin: right ? '98.7% center' : '2% center',
              backfaceVisibility: 'hidden',
            });
            const print = printedCover.cloneNode(true) as HTMLElement;
            if (right) print.querySelectorAll('.v5-copy,.v5-btn-sheen,.v5-atmosphere,.v5-photo-wrap').forEach(node => node.remove());
            print.querySelectorAll<HTMLElement>('img.v5-layer').forEach(image => {
              image.style.clipPath = `url(#v5-cl52-${right ? 'flap' : 'body'})`;
            });
            wing.append(print);
            paper.append(wing);
            temporaryNodes.push(wing);
            anim(wing, [
              { transform: 'rotateY(0deg) translateX(0)', opacity: 1 },
              { transform: `rotateY(${right ? 38 : -32}deg)`, opacity: 1, offset: .5 },
              { transform: `rotateY(${right ? 92 : -84}deg)`, opacity: 0 },
            ], right ? 760 : 840, right ? 0 : 180, 'cubic-bezier(.4,0,.2,1)');
          }
          paper.classList.add('v5-split-opening');
          break;
        }

        case 'silver-vellum': {
          // Silver light: the translucent paper layer glides right, preserving the quiet leaf-shadow language.
          totalDuration = 1060;
          const vellumSheet = clipLayer(background, 'inset(0)', 'center', 9);
          vellumSheet.style.filter = 'drop-shadow(-10px 0 16px rgba(70,72,68,.16))';
          anim(vellumSheet, [
            { transform: 'translateX(0)', opacity: 1 },
            { transform: 'translateX(18%)', opacity: .96, offset: .42 },
            { transform: 'translateX(108%)', opacity: 0 },
          ], 860, 40);
          for (const key of ['title', 'bride', 'groom', 'date', 'invitation', 'guest']) {
            moveLabel(key, 'translateX(34cqw)', 720, 80, false);
          }
          anim(background, [{ opacity: 1 }, { opacity: 0 }], 320, 720);
          break;
        }
      }

      if (!('printOpening' in profile)) {
        move(buttonLayer, 'translateY(14px) scale(.96)', 240, 0, false);
        if (buttonSheen) move(buttonSheen, 'translateY(14px)', 240, 0, false);
        hideLayer('button', 14, 240, 0);
        for (const key of ['bride', 'groom', 'date', 'invitation', 'guest']) {
          hideLayer(key, 12, 300, 40);
        }
      }

      animations.push(
        root.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: profile.code === 'CL52' ? 580 : 320,
          delay: profile.code === 'CL52' ? totalDuration - 580 : Math.max(680, totalDuration - 320),
          fill: 'forwards',
          easing: 'ease-in-out',
        }),
      );
      await Promise.allSettled(animations.map(a => a.finished));
    } else if (typeof root.animate === 'function' && (coverDesign || ['CL96', 'CL77', 'CL52', 'CL84'].includes(profile.code))) {
      const fade = anim(root, [{ opacity: 1 }, { opacity: 0 }], 160, 0, 'ease-out');
      await Promise.allSettled([fade.finished]);
    }

    if (opening === currentOpening) finish(true);
  };

  root.addEventListener('v5:open', event => {
    // Folio covers require a real visitor action even when an archived preview
    // or host route requests open=true during its initial setup.
    if ('coverComposition' in profile && /^(folio|avant|illustrated)-/.test(profile.coverComposition) && !win.navigator.userActivation?.isActive) return;
    void open(Boolean((event as CustomEvent).detail?.immediate));
  });
  root.addEventListener('v5:data', event => update((event as CustomEvent).detail));
  root.addEventListener('v5:close', () => {
    if (!root.hidden) return;
    root.hidden = false;
    paper.style.transform = '';
    lock();
    fit();
    doc.dispatchEvent(new win.CustomEvent('cl:cover-close'));
  });

  const openButton = text.get('button')?.parentElement;
  openButton?.addEventListener('click', event => {
    event.stopPropagation();
    void open();
  });

  // Subtle 3D micro-parallax tilt on desktop hover
  if (!('editorialCover' in profile) && !['CL17', 'CL77'].includes(profile.code) && win.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    paper.addEventListener('pointermove', event => {
      if (opening || root.hidden || isReducedMotion()) return;
      const rect = paper.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      paper.style.transform = `rotateX(${(-ny * 3.6).toFixed(2)}deg) rotateY(${(nx * 3.6).toFixed(2)}deg)`;
    });
    paper.addEventListener('pointerleave', () => {
      paper.style.transform = '';
    });
  }

  // Unified pointer tap + natural swipe/pull gestures across all 7 covers
  const isVerticalCover =
    profile.effect === 'vellum' ||
    profile.effect === 'ribbon' ||
    profile.effect === 'tag' ||
    profile.effect === 'blush-envelope';
  paper.style.touchAction = isVerticalCover ? 'pan-x' : 'pan-y';
  let gesture: { id: number; x: number; y: number } | undefined;
  paper.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    try {
      paper.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events without an active pointer.
    }
  });
  paper.addEventListener('lostpointercapture', () => {
    gesture = undefined;
  });
  paper.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dyUp = gesture.y - event.clientY;
    const dyDown = event.clientY - gesture.y;
    gesture = undefined;

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dyUp);

    // Direct tap anywhere on the cover card opens cleanly
    if (absDx < 10 && absDy < 10) {
      void open();
      return;
    }

    if (deliberateQuartet) return;

    if (profile.effect === 'tag' && (dyDown >= 34 || absDy >= 40) && absDy > absDx) {
      void open();
    } else if (
      (profile.effect === 'vellum' || profile.effect === 'ribbon' || profile.effect === 'blush-envelope') &&
      (dyUp >= 36 || absDx >= 44)
    ) {
      void open();
    } else if (!isVerticalCover && absDx >= 40 && absDx > absDy) {
      void open();
    }
  });

  replay.addEventListener('click', () => {
    const scrollTarget = doc.querySelector<HTMLElement>('[data-autoscroll-root], [class*="customScroll"], .pc-content, #app-view-index');
    scrollTarget?.scrollTo({ top: 0, behavior: 'auto' });
    win.scrollTo({ top: 0, behavior: 'auto' });
    root.dispatchEvent(new win.CustomEvent('v5:close'));
  });

  root.addEventListener('keydown', event => {
    if (deliberateQuartet && event.key === 'Tab') {
      event.preventDefault();
      openButton?.focus({ preventScroll: true });
    } else if (event.key === 'Escape' && !deliberateQuartet) {
      event.preventDefault();
      finish(true);
    } else if ((event.key === 'Enter' || event.key === ' ') && event.target === openButton) {
      event.preventDefault();
      if (event.repeat) return;
      void open();
    }
  });

  doc.body.append(root);
  lock();
  if (deliberateQuartet) openButton?.focus({ preventScroll: true });
  new win.ResizeObserver(fit).observe(paper);
  if (coverDesign) void doc.fonts.ready.then(fit);

  const readNode = (id: string) => {
    const node = doc.querySelector(`[data-node-id="${id}"]`);
    if ('coverComposition' in profile && /^(avant|illustrated)-/.test(profile.coverComposition)) {
      const editable = node?.querySelector<HTMLElement>('[contenteditable]');
      return (editable?.innerText || (node as HTMLElement | null)?.innerText || node?.textContent || '').trim();
    }
    return (node?.querySelector('[contenteditable]')?.textContent || node?.textContent || '').trim();
  };

  const readLiveCustomPhoto = () => {
    for (const id of profile.photoNodes) {
      const node = doc.querySelector(`[data-node-id="${id}"]`);
      const img = node?.querySelector<HTMLImageElement>('img');
      const src = img?.getAttribute('src') || img?.src || '';
      if (src && (/^blob:|^data:image\//i.test(src) || src.includes('/uploads/'))) {
        return src;
      }
    }
    return undefined;
  };

  const cleanSourceName = (value: string) => {
    const clean = value.replace(/^(?:bride|groom|cô\s*dâu|chú\s*rể)\s*[/:：|-]\s*/iu, '').trim();
    return 'coverComposition' in profile ? clean.replace(/\s+/g, ' ').replace(/\s*\(/g, ' (') : clean;
  };
  const sourceNames = profile.nameNodes.flatMap(id =>
    readNode(id)
      .split(/\s*(?:&|\+)\s*/)
      .map(cleanSourceName)
      .filter(Boolean),
  );
  const bride = profile.brideFirst ? sourceNames[0] : sourceNames[1];
  const groom = profile.brideFirst ? sourceNames[1] : sourceNames[0];
  let rawSourceDate = 'dateNodes' in profile
    ? profile.dateNodes.map(id => readNode(id).match(/\d+/)?.[0] || '').join('/')
    : readNode(profile.dateNode);
  if ('sourceCalendarNode' in profile) {
    try {
      const source = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}');
      rawSourceDate = source.nodes?.[profile.sourceCalendarNode]?.props?.selectedDate || rawSourceDate;
    } catch { /* Keep the source text when its embedded calendar is unavailable. */ }
  }
  const sourceDate = coverDesign === 'signature'
    ? rawSourceDate.replace(/\s*([./-])\s*/g, '$1').replace(/tháng(?=\d)/iu, 'tháng ')
    : rawSourceDate;
  const isoDate = sourceDate.match(/\b(\d{4})[-.](\d{2})[-.](\d{2})/);
  const localDate = sourceDate.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  const writtenDate = sourceDate.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/iu);
  const englishDate = 'sourceEnglishDate' in profile
    ? sourceDate.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s*(\d{4})/i)
    : null;
  const englishMonth = englishDate
    ? ['january','february','march','april','may','june','july','august','september','october','november','december'].indexOf(englishDate[1].toLowerCase()) + 1
    : 0;

  const parsedDate = isoDate
    ? isoDate.slice(1).reverse().join('/')
    : localDate?.slice(1).join('/') || writtenDate?.slice(1).join('/') || (englishDate ? `${englishDate[2]}/${englishMonth}/${englishDate[3]}` : sourceDate);
  update({
    bride,
    groom,
    date: coverDesign === 'signature' && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(parsedDate)
      ? parsedDate.split('/').map((part, index) => index < 2 ? part.padStart(2, '0') : part).join('/')
      : parsedDate,
    photo: readLiveCustomPhoto(),
  });

  if (params.get('open') === 'true' && !deliberateQuartet) finish(false);
}
