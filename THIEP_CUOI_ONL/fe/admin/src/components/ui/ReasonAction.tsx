import { useState } from 'react';

export function ReasonAction({ label, onConfirm, requireEvidence = false }: { label: string; onConfirm: (reason: string, evidence: string) => Promise<boolean>; requireEvidence?: boolean }) {
  const [open, setOpen] = useState(false), [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  if (!open) return <button type="button" className="glass-btn-secondary px-3 py-1.5 text-xs" onClick={() => setOpen(true)}>{label}</button>;
  return <form className="flex flex-wrap items-end gap-2" onSubmit={async event => { event.preventDefault(); if (await onConfirm(reason, evidence)) { setOpen(false); setReason(''); setEvidence(''); } }}><label className="text-xs">Lý do điều chỉnh<input autoFocus required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} className="glass-input block mt-1 px-2 py-1.5" /></label>{requireEvidence && <label className="text-xs">Chứng từ<input required maxLength={2000} value={evidence} onChange={event => setEvidence(event.target.value)} className="glass-input block mt-1 px-2 py-1.5" /></label>}<button className="glass-btn-primary px-3 py-1.5 text-xs">Xác nhận</button><button type="button" className="glass-btn-secondary px-3 py-1.5 text-xs" onClick={() => setOpen(false)}>Giữ nguyên</button></form>;
}
