import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoveaImage } from '../LoveaImage';
import { SUPPORT_PROCESS_STEPS } from './supportProcessData';

export function SupportProcess() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const instanceId = `support-process-${useId()}`;

  // Automatic activation follows keyboard focus; nothing advances on a timer.
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % SUPPORT_PROCESS_STEPS.length; break;
      case 'ArrowLeft': next = (index - 1 + SUPPORT_PROCESS_STEPS.length) % SUPPORT_PROCESS_STEPS.length; break;
      case 'Home': next = 0; break;
      case 'End': next = SUPPORT_PROCESS_STEPS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="support-process" aria-labelledby={`${instanceId}-title`} data-support-reveal>
      <div className="support-process-intro">
        <div className="support-process-title"><h2 id={`${instanceId}-title`}>Quy trình tạo thiệp<br />chỉ với 4 bước<br />đơn giản</h2>
        <svg className="support-process-flourish" viewBox="0 0 120 30" width="94" height="25" fill="none" aria-hidden="true"><path d="M2 21c30 11 50-2 56-11 5-9-3-13-8-5-6-8-15-4-9 4 7 10 29 17 77 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg></div>
        <p>Tạo thiệp cưới online nhanh chóng với quy trình tinh gọn, dễ thực hiện cho mọi cặp đôi.</p>
      </div>

      <div className="support-process-tabs" role="tablist" aria-label="Bốn bước tạo thiệp" aria-orientation="horizontal">
        {SUPPORT_PROCESS_STEPS.map((step, index) => (
          <button
            key={step.id}
            ref={element => { tabs.current[index] = element; }}
            className={`support-process-tab${active === index ? ' is-active' : ''}`}
            id={`${instanceId}-tab-${step.id}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls={`${instanceId}-panel-${step.id}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={event => onTabKeyDown(event, index)}
          >
            <span className="support-process-tab-number" aria-hidden="true">0{index + 1}</span>
            <span>{step.tabLabel}</span>
          </button>
        ))}
      </div>

      <div className="support-process-panels">
        {SUPPORT_PROCESS_STEPS.map((step, index) => (
          <div
            key={step.id}
            className={`support-process-panel${active === index ? ' is-active' : ''}`}
            id={`${instanceId}-panel-${step.id}`}
            role="tabpanel"
            aria-labelledby={`${instanceId}-tab-${step.id}`}
            aria-hidden={active !== index}
            inert={active !== index}
            tabIndex={0}
          >
            <span className="support-process-number" aria-hidden="true">0{index + 1}</span>
            <div className="support-process-copy">
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <Link className="support-process-action support-button" to={step.to}>
                {step.actionLabel} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <figure className="support-process-art">
              <div className="support-process-devices">
              <div className="support-laptop">
                <div className="support-laptop-screen">
                  {active === index && <LoveaImage src={step.image} alt={step.imageAlt} width={1280} height={820} loading="lazy" decoding="async" />}
                </div>
                <span className="support-laptop-base" aria-hidden="true" />
              </div>
              <div className="support-phone">
                <div className="support-phone-screen">
                  {active === index && <LoveaImage
                    src="/media/lovea/support/invitation-mobile.webp"
                    alt="Thiệp cưới mẫu Lovea trên màn hình điện thoại"
                    width={390}
                    height={844}
                    loading="lazy"
                    decoding="async"
                  />}
                </div>
              </div>
              </div>
              <figcaption className="support-process-caption">{step.caption}</figcaption>
            </figure>
          </div>
        ))}
      </div>
    </section>
  );
}
