export interface EditorNodeMotion {
  preset: 'fade' | 'rise' | 'zoom' | 'none';
  durationMs?: number; delayMs?: number;
}
export function applyEditorNodeMotion(element: HTMLElement, motion?: EditorNodeMotion) {
  if (!motion) { delete element.dataset.loveaNodeMotion; return; }
  if (!['fade', 'rise', 'zoom', 'none'].includes(motion.preset)) return;
  const doc = element.ownerDocument;
  if (!doc.getElementById('lovea-node-motion-styles')) {
    const style = doc.createElement('style'); style.id = 'lovea-node-motion-styles';
    style.textContent = `@keyframes lovea-node-fade{from{opacity:0}to{opacity:1}}@keyframes lovea-node-rise{from{opacity:0;translate:0 16px}to{opacity:1;translate:0 0}}@keyframes lovea-node-zoom{from{opacity:0;scale:.96}to{opacity:1;scale:1}}@media(prefers-reduced-motion:reduce){[data-lovea-node-motion]{animation-name:lovea-node-fade!important;animation-duration:100ms!important;animation-delay:0ms!important}}`;
    doc.head.append(style);
  }
  element.dataset.loveaNodeMotion = motion.preset;
  if (motion.preset === 'none') { element.style.animation = 'none'; return; }
  const duration = Math.max(100, Math.min(5000, motion.durationMs ?? 700));
  const delay = Math.max(0, Math.min(5000, motion.delayMs ?? 0));
  // Individual translate/scale preserve the source's transform, rotation and mask.
  element.style.animation = `lovea-node-${motion.preset} ${duration}ms cubic-bezier(.16,1,.3,1) ${delay}ms 1 both`;
}
export function replayEditorNodeMotion(element: HTMLElement) {
  element.getAnimations().forEach(animation => {
    if ('animationName' in animation && String(animation.animationName).startsWith('lovea-node-')) { animation.currentTime = 0; animation.play(); }
  });
}
