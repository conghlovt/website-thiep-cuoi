import type { LoveaNodeMeta } from './loveaTypes';

/** A separate, explicit role label is evidence; left/right position alone is not. */
export function sourceCoupleNames(nodes: LoveaNodeMeta[]) {
  const result = new Map<string, 'brideName' | 'groomName'>();
  const clean = (value = '') => value.normalize('NFC').replace(/\s+/g, ' ').trim();
  const labels = nodes.filter(node => node.type === 'text' && /^(cô dâu|chú rể|bride|groom)$/iu.test(clean(node.defaultText)));
  for (const label of labels) {
    const field = /^(cô dâu|bride)$/iu.test(clean(label.defaultText)) ? 'brideName' : 'groomName';
    const candidates = nodes.filter(node => node.type === 'text' && node !== label &&
      /^[\p{L}]+(?:[ '\u2019-][\p{L}]+){1,6}$/u.test(clean(node.defaultText)) &&
      !/^(cô dâu|chú rể|bride|groom|mb bank|nhà trai|nhà gái)$/iu.test(clean(node.defaultText)) &&
      node.top >= label.top + label.height * .4 && node.top - label.top < 150 &&
      Math.abs(node.left + node.width / 2 - label.left - label.width / 2) < 140)
      .sort((a, b) => (a.top - label.top + Math.abs(a.left - label.left) * .3) - (b.top - label.top + Math.abs(b.left - label.left) * .3));
    const name = candidates[0];
    if (!name) continue;
    const full = clean(name.defaultText).toLocaleLowerCase('vi');
    const short = full.split(' ').slice(-2).join(' ');
    for (const node of nodes) {
      const value = clean(node.defaultText).toLocaleLowerCase('vi');
      if (node.type === 'text' && (value === full || value === short)) {
        // Conflicting evidence stays unlinked, rather than swapping a couple's names.
        if (!result.has(node.nodeId) || result.get(node.nodeId) === field) result.set(node.nodeId, field);
        else result.delete(node.nodeId);
      }
    }
  }
  return result;
}
