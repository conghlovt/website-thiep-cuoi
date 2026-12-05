import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePublicMetadata } from '../../features/marketing/usePublicMetadata';
import './public-route-state.css';

export function PublicRouteState({ title = 'Không tìm thấy trang', description = 'Đường dẫn này có thể đã thay đổi. Bạn có thể về Lovea hoặc tìm một mẫu thiệp trong bộ sưu tập.', onRetry, standalone = false }: { title?: string; description?: string; onRetry?: () => void; standalone?: boolean }) {
  usePublicMetadata(title, window.location.pathname, description);
  return <section className={`lovea-route-state${standalone ? ' lovea-route-state--standalone' : ''}`} aria-labelledby="lovea-route-state-title">
    <div><h1 id="lovea-route-state-title" tabIndex={-1}>{title}</h1><p>{description}</p>
      <div className="lovea-route-state-actions">
        {onRetry && <button type="button" onClick={onRetry}><RefreshCw size={18} aria-hidden="true" />Thử lại</button>}
        <Link to="/"><ArrowLeft size={18} aria-hidden="true" />Về Lovea</Link>
        <Link to="/mau-thiep">Khám phá mẫu thiệp<ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </div>
  </section>;
}
