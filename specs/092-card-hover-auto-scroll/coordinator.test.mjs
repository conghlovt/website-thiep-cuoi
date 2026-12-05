import assert from 'node:assert/strict';
import test from 'node:test';
import { createCardPreviewCoordinator } from '../../THIEP_CUOI_ONL/fe/web/src/components/common/card-preview/cardPreviewCoordinator.ts';

function setup() {
  let now = 0, id = 0;
  const timers = new Map();
  const store = createCardPreviewCoordinator({
    set(run, delay) { const key = ++id; timers.set(key, { run, at: now + delay }); return key; },
    clear(key) { timers.delete(key); },
  });
  const advance = (ms) => {
    const end = now + ms;
    for (;;) {
      const entry = [...timers].sort((a, b) => a[1].at - b[1].at).find(([, value]) => value.at <= end);
      if (!entry) break;
      now = entry[1].at; timers.delete(entry[0]); entry[1].run();
    }
    now = end;
  };
  ['a', 'b', 'c'].forEach(key => store.register(key));
  return { store, advance, timers };
}
test('hover activates immediately and leaving releases its preview', () => {
  const { store, advance, timers } = setup();
  store.request('a'); assert.equal(store.phase('a'), 'active');
  store.stop('a'); advance(1000); assert.equal(store.snapshot().owner, null); assert.equal(timers.size, 0);
});
test('successor skips exit delay but preserves an empty-owner commit', () => {
  const { store, advance } = setup(); const states = [];
  store.subscribe(() => states.push(store.snapshot()));
  store.request('a'); advance(180); store.request('b');
  assert.equal(store.phase('a'), 'idle'); assert.equal(store.phase('b'), 'queued');
  advance(0);
  assert.equal(store.snapshot().owner, 'b'); assert.equal(store.phase('a'), 'idle');
  assert(states.some(state => state.owner === null && state.queued === 'b'));
});
test('only most recent target can acquire a released lease', () => {
  const { store, advance } = setup(); store.request('a'); advance(180);
  store.request('b'); store.request('c'); assert.equal(store.phase('b'), 'idle');
  advance(180); assert.equal(store.snapshot().owner, 'c');
});
test('leaving a queued successor never loads it', () => {
  const { store, advance } = setup(); store.request('a'); advance(180);
  store.request('b'); store.stop('b'); advance(500); assert.equal(store.snapshot().owner, null);
});
test('re-entering current card interrupts its exit without releasing the lease', () => {
  const { store, advance } = setup(); store.request('a'); store.stop('a');
  const states = [];store.subscribe(() => states.push(store.snapshot()));
  advance(50); store.request('a'); advance(500);
  assert.equal(store.phase('a'), 'active'); assert.equal(store.phase('b'), 'idle');
  assert(states.every(state => state.owner === 'a'));
});
test('unmount and hidden/offscreen cancellation release timers and owner', () => {
  const { store, advance, timers } = setup(); store.request('a'); advance(180);
  store.stop('a', true); assert.equal(store.snapshot().owner, null);
  store.request('b'); store.dispose('b'); advance(1000); assert.equal(timers.size, 0);
  store.request('b'); assert.equal(store.phase('b'), 'idle');
});
test('unmounting owner does not drop a registered queued target', () => {
  const { store, advance } = setup(); store.request('a'); advance(180); store.request('b');
  store.dispose('a'); advance(0); assert.equal(store.phase('b'), 'active');
});
