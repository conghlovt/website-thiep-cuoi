import type { LoveaFieldBinding, LoveaSharedData } from './loveaTypes';
import { EXTENDED_COUPLE_FIELDS } from './editorFieldCatalog';

export function EditorCoupleFields({ shared, bindings, onChange }: {
  shared: LoveaSharedData; bindings: Set<LoveaFieldBinding>;
  onChange: (patch: Partial<LoveaSharedData>) => void;
}) {
  const fields = EXTENDED_COUPLE_FIELDS.filter(([key]) => bindings.has(key));
  if (!fields.length) return null;
  return <fieldset className="editor-couple-fields"><legend>Thông tin đã liên kết trên thiệp</legend>
    {fields.map(([key, label]) => <label key={key}>{label}{key === 'loveStory' || key === 'invitationText'
      ? <textarea rows={4} value={shared[key] || ''} onChange={event => onChange({ [key]: event.target.value })} />
      : <input value={shared[key] || ''} onChange={event => onChange({ [key]: event.target.value })} />}</label>)}
  </fieldset>;
}
