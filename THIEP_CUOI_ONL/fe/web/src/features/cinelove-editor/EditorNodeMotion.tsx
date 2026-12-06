import { RotateCcw } from 'lucide-react';
import type { EditorNodeMotion as NodeMotion } from './nodeMotionRuntime';

export function EditorNodeMotion({ motion, onChange, onReplay }: { motion?: NodeMotion; onChange: (motion: NodeMotion | undefined) => void; onReplay: () => void }) {
  return <fieldset className="editor-node-motion"><legend>Chuyển động của mục này</legend>
    <label>Hiệu ứng<select value={motion?.preset || 'template-default'} onChange={event => onChange(event.target.value === 'template-default' ? undefined : { preset: event.target.value as NodeMotion['preset'], durationMs: motion?.durationMs ?? 700, delayMs: motion?.delayMs ?? 0 })}>
      <option value="template-default">Giữ nguyên theo mẫu</option><option value="fade">Hiện nhẹ</option><option value="rise">Nâng nhẹ</option><option value="zoom">Phóng nhẹ</option><option value="none">Không chuyển động</option>
    </select></label>
    {motion && motion.preset !== 'none' && <>
      <label>Thời lượng · {motion.durationMs ?? 700} ms<input type="range" min={100} max={5000} step={100} value={motion.durationMs ?? 700} onChange={event => onChange({ ...motion, durationMs: Number(event.target.value) })} /></label>
      <label>Độ trễ · {motion.delayMs ?? 0} ms<input type="range" min={0} max={5000} step={100} value={motion.delayMs ?? 0} onChange={event => onChange({ ...motion, delayMs: Number(event.target.value) })} /></label>
      <button type="button" onClick={onReplay}><RotateCcw size={16} />Chạy lại mục này</button>
    </>}
    <p>Chỉ ghi đè khi bạn chọn hiệu ứng riêng. Các mục khác giữ nguyên chuyển động gốc.</p>
  </fieldset>;
}
