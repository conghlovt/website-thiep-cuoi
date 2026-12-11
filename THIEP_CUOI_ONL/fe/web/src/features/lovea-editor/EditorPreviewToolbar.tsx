import { ChevronDown, ExternalLink, Monitor, Pause, Play, RefreshCw, RotateCcw, Smartphone, Square, Tablet, UserRound, Volume2, VolumeX, X } from 'lucide-react';

export type PreviewDevice = 'mobile' | 'tablet' | 'desktop';
interface PreviewToolbarProps {
  title: string; status: string; device: PreviewDevice; ready: boolean; playing: boolean; paused: boolean;
  guestName: string; guestPlaceholder: string; originalUrl: string;
  onDevice: (device: PreviewDevice) => void; onGuestName: (name: string) => void;
  onReplay: () => void; onDemo: () => void; onClose: () => void;
}

export function EditorPreviewToolbar(p: PreviewToolbarProps) {
  return <>
    <header className="editor-preview-toolbar">
      <div className="editor-preview-identity"><h2 title={p.title}>{p.title}</h2><p>{p.status}</p></div>
      <div className="editor-preview-controls">
        <div className="editor-preview-devices" role="group" aria-label="Thiết bị xem trước">
          {([{ id: 'mobile', label: 'Di động', icon: Smartphone }, { id: 'tablet', label: 'Tablet', icon: Tablet }, { id: 'desktop', label: 'Máy tính', icon: Monitor }] as const).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={p.device === id} onClick={() => p.onDevice(id)}><Icon size={16} aria-hidden="true" /><span>{label}</span></button>)}
        </div>
        <div className="editor-preview-actions" role="group" aria-label="Điều khiển bản xem trước">
          <button type="button" disabled={!p.ready} onClick={p.onReplay} aria-label="Phát lại từ đầu" title="Phát lại từ đầu"><RefreshCw size={17} aria-hidden="true" /><span>Phát lại</span></button>
          <button type="button" disabled={!p.ready} onClick={p.onDemo} className="editor-preview-demo" aria-pressed={p.playing} aria-label={p.playing ? 'Tạm dừng trình diễn' : p.paused ? 'Tiếp tục trình diễn' : 'Chạy trình diễn'} title={p.playing ? 'Tạm dừng trình diễn' : p.paused ? 'Tiếp tục trình diễn' : 'Mở thiệp và tự cuộn để xem hiệu ứng'}>{p.playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}<span>{p.playing ? 'Tạm dừng' : p.paused ? 'Tiếp tục' : 'Trình diễn'}</span></button>
          <a href={p.originalUrl} target="_blank" rel="noopener noreferrer" aria-label="Xem mẫu gốc trong tab mới" title="Xem mẫu gốc trong tab mới"><ExternalLink size={17} aria-hidden="true" /><span>Mẫu gốc</span></a>
        </div>
      </div>
      <button className="editor-preview-close" type="button" onClick={p.onClose} aria-label="Đóng xem trước" title="Đóng xem trước"><X size={21} aria-hidden="true" /></button>
    </header>
    <details className="editor-preview-recipient">
      <summary><UserRound size={16} aria-hidden="true" /><span>Khách xem thử</span><strong title={p.guestName || p.guestPlaceholder}>{p.guestName || p.guestPlaceholder}</strong><small>Chỉ xem thử</small><ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="editor-preview-recipient-fields">
        <label htmlFor="editor-preview-guest">Tên khách trên thiệp</label><input id="editor-preview-guest" value={p.guestName} maxLength={150} placeholder={p.guestPlaceholder} onChange={event => p.onGuestName(event.target.value)} aria-describedby="editor-preview-sandbox-note" />
        <span id="editor-preview-sandbox-note">Lời chúc &amp; RSVP chỉ xem thử, không tạo phản hồi thật.</span>
      </div>
    </details>
  </>;
}

export function EditorPreviewTransport(p: { progress: number; speed: number; muted: boolean; playing: boolean; ready: boolean; onPause: () => void; onReplay: () => void; onSpeed: (speed: number) => void; onMute: () => void; onStop: () => void }) {
  const progress = Math.max(0, Math.min(100, Math.round(p.progress)));
  return <div className="editor-preview-transport" aria-label="Trình diễn hiệu ứng thiệp">
    <div className="editor-preview-progress"><span>{p.playing ? 'Trình diễn' : progress === 100 ? 'Đã xem xong' : 'Đã tạm dừng'}</span><progress value={progress} max={100} aria-label="Tiến trình cuộn thiệp" /><span className="editor-preview-progress-value">{progress}%</span></div>
    <fieldset className="editor-preview-playback" disabled={!p.ready} aria-label="Điều khiển trình diễn">
      <button type="button" onClick={p.onPause} title={p.playing ? 'Tạm dừng trình diễn' : 'Tiếp tục trình diễn'} aria-label={p.playing ? 'Tạm dừng trình diễn' : 'Tiếp tục trình diễn'}>{p.playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>
      <button type="button" onClick={p.onReplay} title="Phát lại trình diễn" aria-label="Phát lại trình diễn"><RotateCcw size={17} aria-hidden="true" /></button>
      <label>Tốc độ<select value={p.speed} onChange={event => p.onSpeed(Number(event.target.value))}>{[.75, 1, 1.5].map(speed => <option key={speed} value={speed}>{speed}×</option>)}</select></label>
      <button type="button" onClick={p.onMute} title={p.muted ? 'Bật nhạc thiệp' : 'Tắt tiếng'} aria-label={p.muted ? 'Bật nhạc thiệp' : 'Tắt tiếng'}>{p.muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}</button>
      <button type="button" onClick={p.onStop} title="Dừng trình diễn" aria-label="Dừng trình diễn"><Square size={16} aria-hidden="true" /></button>
    </fieldset>
  </div>;
}
