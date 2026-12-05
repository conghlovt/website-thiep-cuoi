import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import { ShowcaseVisual } from "../../components/common/ShowcaseVisual";
import type { WeddingTemplate } from "../../types/domain";
import { useWallInteraction } from "./useWallInteraction";
import "../../styles/lovea-template-rails.css";

export function LoveaCollections({
  templates,
  onPreview,
  onSelect,
}: {
  templates: WeddingTemplate[];
  onPreview: (template: WeddingTemplate) => void;
  onSelect: (template: WeddingTemplate) => void;
}) {
  const [paused, setPaused] = useState(false);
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
      data-paused={paused}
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
          <p className="lovea-wall-motion-copy">
            {templates.length} mẫu thiệp, mỗi mẫu một câu chuyện. Rê chuột để
            xem nội dung chuyển động.
          </p>
          <p className="lovea-wall-manual-copy">
            {templates.length} mẫu thiệp. Vuốt hoặc cuộn ngang để khám phá. Chọn
            một mẫu để xem demo.
          </p>
        </div>
        <div className="lovea-wall-actions">
          <button
            className="lovea-wall-pause"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
            {paused ? "Tiếp tục chuyển động" : "Dừng chuyển động"}
          </button>
          <Link className="lovea-text-link" to="/mau-thiep">
            Xem tất cả mẫu <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      <div className="lovea-wall-rows">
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
                        <span>{template.referenceCode || template.code}</span>
                        <button
                          tabIndex={copy === 1 ? -1 : 0}
                          onClick={() => onSelect(template)}
                          aria-label={`Dùng mẫu ${template.referenceCode || template.code}`}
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
      </div>
      <p className="lovea-wall-hint lovea-container">
        Trên điện thoại, vuốt ngang để khám phá, chạm vào mẫu để xem nội dung
        cuộn. Chọn “Xem thông tin mẫu” để mở chi tiết; bìa xuất hiện trong demo.
      </p>
    </section>
  );
}
