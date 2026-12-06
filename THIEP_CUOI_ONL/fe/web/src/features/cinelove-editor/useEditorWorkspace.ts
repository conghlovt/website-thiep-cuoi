import { useCallback, useState } from 'react';
import { editorOwnerScope } from './editorStorage';

export type EditorTool = 'quick' | 'photos' | 'calendar_events' | 'audio' | 'qrgift' | 'text' | 'layers' | 'templates' | 'backups' | 'cover' | 'review' | 'publish' | 'guests' | 'engagement';
export const GUIDED_STEPS = [
  { id: 'couple', title: 'Cặp đôi', description: 'Tên, gia đình và lời mời', tool: 'quick' },
  { id: 'events', title: 'Lịch & địa điểm', description: 'Ngày, giờ và các sự kiện', tool: 'calendar_events' },
  { id: 'content', title: 'Ảnh & nội dung', description: 'Chọn ảnh và sửa câu chuyện', tool: 'photos' },
  { id: 'cover', title: 'Bìa & hiệu ứng', description: 'Trải nghiệm mở thiệp', tool: 'cover' },
  { id: 'utilities', title: 'Nhạc & tiện ích', description: 'Âm nhạc, lịch và mừng cưới', tool: 'audio' },
  { id: 'review', title: 'Kiểm tra', description: 'Xem thiệp như khách mời', tool: 'review' },
  { id: 'publish', title: 'Xuất bản', description: 'Kiểm tra và chia sẻ liên kết', tool: 'publish' },
] as const;
interface WorkspacePreferences { advanced: boolean; step: number; tool: EditorTool }
const DEFAULTS: WorkspacePreferences = { advanced: false, step: 0, tool: 'quick' };
const TOOLS = new Set<string>([...GUIDED_STEPS.map(step => step.tool), 'qrgift', 'text', 'layers', 'templates', 'backups', 'guests', 'engagement']);
function read(key: string): WorkspacePreferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (value && typeof value.advanced === 'boolean' && Number.isInteger(value.step) && value.step >= 0 && value.step < GUIDED_STEPS.length && TOOLS.has(value.tool)) return value;
  } catch { /* Preferences are optional; document storage has its own visible error. */ }
  return DEFAULTS;
}
/** UI preferences are account/page scoped and excluded from document history. */
export function useEditorWorkspace(pageId?: string) {
  const key = `lovea_editor_workspace:${editorOwnerScope()}:${pageId || 'pending'}`;
  const [state, setState] = useState(() => ({ key, value: read(key) }));
  if (state.key !== key) setState({ key, value: read(key) });
  const value = state.key === key ? state.value : read(key);
  const update = useCallback((patch: Partial<WorkspacePreferences>) => setState(previous => {
    const next = { ...(previous.key === key ? previous.value : read(key)), ...patch };
    if (pageId) try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Optional preferences. */ }
    return { key, value: next };
  }), [key, pageId]);
  const setTool = useCallback((tool: EditorTool) => {
    const index = GUIDED_STEPS.findIndex(step => step.tool === tool);
    update({ tool, ...(index >= 0 ? { step: index } : tool === 'qrgift' ? { step: 4 } : tool === 'text' ? { step: 2 } : {}) });
  }, [update]);
  const setStep = useCallback((step: number) => {
    const index = Math.max(0, Math.min(GUIDED_STEPS.length - 1, step));
    update({ step: index, tool: GUIDED_STEPS[index].tool });
  }, [update]);
  const setAdvanced = useCallback((advanced: boolean) => update({ advanced, ...(!advanced ? { tool: GUIDED_STEPS[value.step].tool } : {}) }), [update, value.step]);
  return { ...value, setTool, setStep, setAdvanced };
}
