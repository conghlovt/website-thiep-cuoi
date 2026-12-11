import { ArrowLeft, ArrowRight, PanelLeft } from 'lucide-react';
import { GUIDED_STEPS } from './useEditorWorkspace';

export function EditorGuidedNavigation({ step, onStep, onEdit, compact }: {
  step: number; onStep: (step: number) => void; onEdit: () => void; compact: boolean;
}) {
  return <nav className="editor-guided-nav" aria-label="Các bước tạo thiệp">
    {!compact ? <ol>{GUIDED_STEPS.map((item, index) => <li key={item.id}>
      <button type="button" aria-current={step === index ? 'step' : undefined} title={item.description} onClick={() => onStep(index)}>
        <span>{index + 1}</span><span>{item.title}</span>
      </button>
    </li>)}</ol> : <>
      <button type="button" className="editor-guided-arrow" aria-label="Bước trước" disabled={step === 0} onClick={() => onStep(step - 1)}><ArrowLeft size={18} /></button>
      <label><span>Bước {step + 1} / {GUIDED_STEPS.length}</span><select aria-label="Chọn bước chỉnh sửa" value={step} onChange={event => onStep(Number(event.target.value))}>
        {GUIDED_STEPS.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}
      </select></label>
      <button type="button" className="editor-guided-edit" onClick={onEdit}><PanelLeft size={17} />Điền nội dung</button>
      <button type="button" className="editor-guided-arrow" aria-label="Bước tiếp theo" disabled={step === GUIDED_STEPS.length - 1} onClick={() => onStep(step + 1)}><ArrowRight size={18} /></button>
    </>}
  </nav>;
}
