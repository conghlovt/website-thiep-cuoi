/** Shared by the prepared invitation HTML and the editor. Keep self-contained. */
export function installL53Envelope(doc: Document, slug: string): void {
  const win = doc.defaultView;
  if (slug !== 'thiep-cuoi-53' || !win || doc.querySelector('[data-l53-envelope]')) return;
  const root = doc.createElement('section');
  root.dataset.l53Envelope = 'true'; root.dataset.clEntryCover = 'blue-envelope';
  root.setAttribute('aria-label', 'Phong bì thiệp cưới');
  const style = doc.createElement('style');
  style.textContent = `
    @font-face{font-family:'Lovea Envelope Serif';src:url('/fonts/covers/quartet-serif-v2-normal.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
    [data-l53-envelope]{position:fixed;inset:0;z-index:99992;display:grid;place-items:center;background:#f8f3eb;overflow:hidden;color:#24466f;font-family:'Lovea Envelope Serif',serif;isolation:isolate}
    [data-l53-envelope][hidden]{display:none!important}
    [data-l53-envelope] *{box-sizing:border-box}
    .l53-envelope-stage{width:min(84vw,430px);position:relative;aspect-ratio:1.15;perspective:1000px;margin-top:4vh}
    .l53-envelope-letter{position:absolute;inset:-18% 7% 8%;padding:9% 5%;background:#fffdf8;border:1px solid #d8cfbf;text-align:center;box-shadow:0 8px 22px #23456822;transition:transform .65s cubic-bezier(.16,1,.3,1) .3s}
    .l53-envelope-letter p{margin:0 0 10px;font:12px/1.6 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}
    .l53-envelope-names{display:block;font-size:clamp(25px,7vw,36px);line-height:1.4;font-weight:400;font-family:'Lovea Envelope Serif',serif;font-synthesis:none;font-kerning:normal;letter-spacing:normal}
    .l53-envelope-names span{display:block;font-family:inherit;letter-spacing:normal}
    .l53-envelope-pocket{position:absolute;inset:38% 0 0;background:#456da1;clip-path:polygon(0 0,50% 34%,100% 0,100% 100%,0 100%);z-index:3;filter:drop-shadow(0 5px 8px #24466f22)}
    .l53-envelope-flap{position:absolute;inset:38% 0 0;background:#325c93;clip-path:polygon(0 0,100% 0,50% 58%);transform-origin:top center;z-index:4;transition:transform .5s ease,z-index 0s .25s}
    .l53-envelope-seal{position:absolute;left:calc(50% - 24px);top:64%;z-index:5;width:48px;height:48px;border:1px solid #ddc494;border-radius:50%;background:#b89761;color:#fff8ef;display:grid;place-items:center;font-size:23px;box-shadow:0 3px 6px #18335133;transition:opacity .2s}
    .l53-envelope-open{position:absolute;left:50%;bottom:-90px;transform:translateX(-50%);min-height:74px;min-width:200px;border:1px solid #325c93;border-radius:999px;background:#325c93;color:#fffdf8;padding:14px 28px;font:600 22px/1.4 Arial,sans-serif;cursor:pointer;white-space:nowrap}
    .l53-envelope-open:focus-visible{outline:3px solid #325c93;outline-offset:5px}
    [data-l53-envelope].is-opening .l53-envelope-flap{transform:rotateX(180deg);z-index:1}
    [data-l53-envelope].is-opening .l53-envelope-letter{transform:translateY(-30%)}
    [data-l53-envelope].is-opening :is(.l53-envelope-seal,.l53-envelope-open){opacity:0;pointer-events:none}
    [data-l53-envelope].is-leaving{opacity:0;transition:opacity .3s ease}
    html[data-l53-entry] [data-node-id="QiXEDdLSWE"]{display:none!important}
    @media(prefers-reduced-motion:reduce){[data-l53-envelope] *{transition:none!important}}
    @media(max-height:520px){.l53-envelope-stage{width:min(65vh,340px);margin-top:-40px}.l53-envelope-open{bottom:-55px}}
  `;
  const stage = doc.createElement('div'); stage.className = 'l53-envelope-stage';
  const letter = doc.createElement('div'); letter.className = 'l53-envelope-letter';
  const heading = doc.createElement('p'); heading.textContent = 'Thiệp mời cưới';
  const names = doc.createElement('strong'); names.className = 'l53-envelope-names';
  const greeting = doc.createElement('p'); greeting.textContent = 'Trân trọng kính mời'; greeting.style.marginTop = '16px';
  letter.append(heading, names, greeting);
  for (const part of ['pocket', 'flap', 'seal']) {
    const element = doc.createElement('div'); element.className = `l53-envelope-${part}`;
    element.setAttribute('aria-hidden', 'true'); if (part === 'seal') element.textContent = '♥'; stage.append(element);
  }
  const button = doc.createElement('button'); button.type = 'button'; button.className = 'l53-envelope-open'; button.textContent = 'Mở thiệp';
  stage.prepend(letter); stage.append(button); root.append(stage); doc.head.append(style); doc.body.append(root);
  doc.documentElement.dataset.l53Entry = 'true';
  const read = (id: string) => (doc.querySelector(`[data-node-id="${id}"] [contenteditable]`)
    || doc.querySelector(`[data-node-id="${id}"]`))?.textContent?.normalize('NFC').trim() || '';
  let previous = '';
  const sync = () => {
    const values = [read('0GfdxiZy7m'), read('9xjM2W8-zO')], value = values.join(' & ');
    if (previous === value) return; previous = value;
    names.replaceChildren(...values.map((text, index) => { const line = doc.createElement('span'); line.textContent = index ? `& ${text}` : text; return line; }));
  };
  sync(); const observer = new win.MutationObserver(sync);
  const canvas = doc.querySelector('#root-page-container'); if (canvas) observer.observe(canvas, { subtree: true, childList: true, characterData: true });
  let timer = 0, leavingTimer = 0;
  const close = () => { win.clearTimeout(timer); win.clearTimeout(leavingTimer); root.hidden = false; root.classList.remove('is-opening', 'is-leaving'); button.disabled = false; };
  const open = () => {
    if (root.hidden || root.classList.contains('is-opening')) return;
    button.disabled = true; root.classList.add('is-opening');
    doc.dispatchEvent(new win.CustomEvent('cl:entry-cover-activate'));
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer = win.setTimeout(() => {
      root.classList.add('is-leaving');
      leavingTimer = win.setTimeout(() => {
        root.hidden = true; doc.documentElement.dataset.clCoverOpen = 'true';
        doc.dispatchEvent(new win.CustomEvent('cl:opening-complete'));
      }, reduced ? 0 : 300);
    }, reduced ? 0 : 850);
  };
  button.addEventListener('click', event => { event.stopImmediatePropagation(); open(); });
  root.addEventListener('lovea:envelope-open', open); root.addEventListener('lovea:envelope-close', close);
  doc.addEventListener('cl:cover-open', open); doc.addEventListener('cl:cover-close', close);
  win.addEventListener('pagehide', () => { observer.disconnect(); win.clearTimeout(timer); win.clearTimeout(leavingTimer); }, { once: true });
}
