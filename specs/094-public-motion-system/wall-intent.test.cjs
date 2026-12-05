const { test } = require('node:test');
const assert = require('node:assert/strict');
const { stripTypeScriptTypes } = require('node:module');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Run the shipped hook's listeners and clock deterministically, without React
// rendering or a browser timing assumption. Browser motion remains separate QA.
function fixture() {
  let now = 0, next = 0, cleanup, hit;
  const timers = new Map();
  class Element {
    constructor(kind, parent) { this.kind = kind; this.parent = parent; this.dataset = {}; this.listeners = new Map(); this.isConnected = true; }
    addEventListener(type, listener) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(listener); }
    removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
    dispatchEvent(event) { for (const callback of this.listeners.get(event.type) || []) callback(event); }
    emit(type, data = {}) { const e = { type, target: this, ...data }; this.dispatchEvent(e); return e; }
    contains(e) { return e === this || !!e?.parent && this.contains(e.parent); }
    matches(selector) { return selector === '.lovea-wall-row' && this.kind === 'row'; }
    closest(selector) { return selector.includes('lovea-showcase-visual') && this.kind === 'card' || selector === '.lovea-wall-row' && this.kind === 'row' ? this : this.parent?.closest(selector); }
  }
  const root = new Element('root'); root.dataset.running = 'true';
  const row = new Element('row', root), otherRow = new Element('row', root);
  for (const item of [row, otherRow]) {
    item.querySelector = () => ({ scrollWidth: 1000 }); item.clientWidth = 300; item.scrollLeft = 0;
  }
  const cards = [new Element('card', row), new Element('card', otherRow)];
  for (const card of cards) {
    card.dataset.cardPreview = 'idle'; card.requests = 0;
    card.addEventListener('card-preview-intent', () => { card.requests++; card.dataset.cardPreview = 'active'; });
    card.addEventListener('card-preview-cancel', () => { card.dataset.cardPreview = 'idle'; });
  }
  root.querySelectorAll = () => cards.filter(c => c.dataset.cardPreview !== 'idle');
  const document = new Element('document'), window = new Element('window');
  document.hidden = false; document.elementFromPoint = () => hit;
  const context = { useEffect: f => { cleanup = f(); }, Element, HTMLElement: Element, document, window,
    Event: class { constructor(type) { this.type = type; } }, performance: { now: () => now }, matchMedia: () => ({ matches: true }),
    setTimeout: (f, delay) => { timers.set(++next, { f, at: now + delay }); return next; }, clearTimeout: id => timers.delete(id) };
  const source = fs.readFileSync(path.join(__dirname, '../../THIEP_CUOI_ONL/fe/web/src/features/marketing/useWallInteraction.ts'), 'utf8');
  const js = stripTypeScriptTypes(source, { mode: 'transform' }).replace(/^import .*;$/gm, '').replace('export function', 'function');
  vm.runInNewContext(js + '\nuseWallInteraction({current:root});', { ...context, root });
  const tick = ms => { const until = now + ms; while ([...timers.values()].some(t => t.at <= until)) { const [id, t] = [...timers].sort((a, b) => a[1].at - b[1].at)[0]; now = t.at; timers.delete(id); t.f(); } now = until; };
  const move = (card, x, y = 100) => { hit = card; document.emit('pointermove', { target: card || root, pointerType: 'mouse', clientX: x, clientY: y }); };
  return { root, row, otherRow, cards, window, document, tick, move, cleanup: () => cleanup(), timers };
}

test('moving rail boundaries and unchanged pointer coordinates never arm hover', () => {
  const f = fixture(); f.move(null, 0); f.move(f.cards[0], 20); f.tick(400);
  assert.equal(f.cards[0].requests, 1);
  f.move(f.cards[1], 20); f.tick(800);
  assert.equal(f.cards[1].requests, 0); f.cleanup();
});
test('intent waits400ms and cancels on exit', () => {
  const f = fixture(); f.move(null, 0); f.move(f.cards[0], 10); f.tick(399);
  assert.equal(f.cards[0].requests, 0); f.tick(1); assert.equal(f.cards[0].requests, 1);
  f.move(f.cards[1], 30); f.root.emit('pointerout', { relatedTarget: f.root }); f.tick(500);
  assert.equal(f.cards[1].requests, 0); f.cleanup();
});
test('wheel cancels active/timed previews, cooldown requires fresh movement and never pauses rows', () => {
  const f = fixture(); f.move(null, 0); f.move(f.cards[0], 10); f.tick(400);
  f.move(f.cards[1], 30); f.window.emit('wheel', { target: f.row });
  assert.equal(f.cards[0].dataset.cardPreview, 'idle'); f.tick(100); f.move(f.cards[1], 31); f.tick(500);
  assert.equal(f.cards[1].requests, 0); assert.equal(f.row.dataset.gesture, undefined); assert.equal(f.otherRow.dataset.gesture, undefined);
  f.move(f.cards[1], 32); f.tick(400); assert.equal(f.cards[1].requests, 1); f.cleanup();
});
test('touch gestures pause their own row, vertical movement releases it, cancel suppresses accidental click', () => {
  const f = fixture(); const p = { target: f.cards[0], pointerId: 8, pointerType: 'touch', clientX: 50, clientY: 50 };
  f.root.emit('pointerdown', p); assert.equal(f.row.dataset.gesture, 'true'); assert.equal(f.otherRow.dataset.gesture, undefined);
  f.root.emit('pointermove', { ...p, clientY: 100 }); assert.equal(f.row.dataset.gesture, 'false');
  f.document.emit('pointercancel', p); let prevented = false;
  f.root.emit('click', { detail: 1, preventDefault: () => { prevented = true; }, stopPropagation() {} }); assert(prevented);
  prevented = false; f.root.emit('click', { detail: 0, preventDefault: () => { prevented = true; }, stopPropagation() {} }); assert.equal(prevented, false);
  f.cleanup(); assert.equal(f.timers.size, 0);
});
test('horizontal native scrolling settles only its own row and cleanup clears pending timers', () => {
  const f = fixture(); f.window.emit('scroll', { target: f.row });
  assert.equal(f.row.dataset.gesture, 'true'); assert.equal(f.otherRow.dataset.gesture, undefined);
  f.tick(200); assert.equal(f.row.dataset.gesture, 'false');
  f.move(null, 0); f.move(f.cards[0], 40); f.cleanup(); f.tick(500); assert.equal(f.cards[0].requests, 0); assert.equal(f.timers.size, 0);
});
test('native pan is bounded to one copy so the next loop cannot expose an empty far end', () => {
  const f = fixture(); f.row.scrollLeft = 1500; f.window.emit('scroll', { target: f.row });
  assert.equal(f.row.scrollLeft, 700); assert.equal(f.otherRow.scrollLeft, 0);
  f.row.scrollLeft = -30; f.window.emit('scroll', { target: f.row }); assert.equal(f.row.scrollLeft, 0);
  f.cleanup();
});
