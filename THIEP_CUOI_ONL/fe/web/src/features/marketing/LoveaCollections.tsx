import { displayTemplateCode } from '../../utils/displayTemplateCode';
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ShowcaseVisual } from "../../components/common/ShowcaseVisual";
import type { WeddingTemplate } from "../../types/domain";
import { useWallInteraction } from "./useWallInteraction";
import "../../styles/lovea-template-rails.css";

export function LoveaCollections({
  templates,
  loading = false,
  error,
  onRetry,
  onPreview,
  onSelect,
}: {
  templates: WeddingTemplate[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onPreview: (template: WeddingTemplate) => void;
  onSelect: (template: WeddingTemplate) => void;
}) {
  const [running, setRunning] = useState(false);
  const section = useRef<HTMLElement>(null);
  useWallInteraction(section);
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    let visible = false;
    const update = () => setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const rows = [
    templates.filter((_, index) => index % 2 === 0),
    templates.filter((_, index) => index % 2 === 1),
  ];
  return (
    <section
      ref={section}
      id="bo-suu-tap"
      className="lovea-template-wall"
      data-lovea-region="R04"
      data-paused={false}
      data-running={running}
      aria-labelledby="lovea-collection-title"
    >
      <div className="lovea-container lovea-section-heading">
        <div>
          <h2 id="lovea-collection-title">
            Một lời mời.
            <br />
            <em>Muôn cách kể chuyện.</em>
          </h2>
        </div>
        <div className="lovea-wall-actions">
          <Link className="lovea-text-link" to="/mau-thiep">
            Xem tất cả mẫu <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      {loading ? <p className="lovea-container" role="status">Đang tải mẫu thiệp…</p> : error ? <div className="lovea-container" role="alert"><p>{error}</p><button type="button" className="lovea-button" onClick={onRetry}>Thử lại</button></div> : !templates.length ? <p className="lovea-container" role="status">Chưa có mẫu thiệp để hiển thị.</p> : <div className="lovea-wall-rows">
        {rows.map((row, rowIndex) => (
          <div
            className="lovea-wall-row"
            key={rowIndex}
            aria-label={`Hàng mẫu ${rowIndex + 1}`}
            tabIndex={0}
          >
            <div
              className="lovea-wall-track"
              style={{
                animationDuration: `${Math.max(60, row.length * 6)}s`,
                animationDirection: rowIndex === 0 ? "normal" : "reverse",
              }}
            >
              {[0, 1].map((copy) => (
                <div
                  className="lovea-wall-group"
                  key={copy}
                  aria-hidden={copy === 1 ? true : undefined}
                  data-copy={copy}
                >
                  {row.map((template) => (
                    <article className="lovea-wall-item" key={template.id}>
                      <ShowcaseVisual
                        template={template}
                        duplicate={copy === 1}
                        hoverIntent
                        onPreview={() => onPreview(template)}
                      />
                      <div className="lovea-wall-item-footer">
                        <span>{displayTemplateCode(template.referenceCode || template.code)}</span>
                        <button
                          tabIndex={copy === 1 ? -1 : 0}
                          onClick={() => onSelect(template)}
                          aria-label={`Dùng mẫu ${displayTemplateCode(template.referenceCode || template.code)}`}
                        >
                          Dùng mẫu <ArrowRight size={14} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>}
    </section>
  );
}
