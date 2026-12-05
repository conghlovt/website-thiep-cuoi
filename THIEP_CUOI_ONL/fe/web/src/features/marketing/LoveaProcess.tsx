import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";

const steps = [
  {
    title: "Chọn mẫu yêu thích",
    text: "Khám phá bộ sưu tập, mở thiệp mẫu để xem bố cục và hiệu ứng trước khi chọn.",
    action: "Khám phá mẫu thiệp",
    to: "/mau-thiep",
  },
  {
    title: "Cá nhân hóa thông tin",
    text: "Thay ảnh, tên hai bạn, ngày cưới và lời mời trong trình chỉnh sửa. Bắt đầu từ một mẫu có sẵn.",
    action: "Xem hướng dẫn chỉnh sửa",
    to: "/huong-dan",
  },
  {
    title: "Xem trước & hoàn thiện",
    text: "Xem thử trên điện thoại và máy tính; kiểm tra lời mời, hình ảnh và thông tin buổi lễ trước khi chia sẻ.",
    action: "Xem thiệp của tôi",
    to: "/pages",
  },
  {
    title: "Xuất bản & chia sẻ",
    text: "Khi đã sẵn sàng, xuất bản từ trang quản lý thiệp và gửi đường dẫn lời mời đến những người thân yêu.",
    action: "Đến trang quản lý thiệp",
    to: "/pages",
  },
];

export function LoveaProcess() {
  const [active, setActive] = useState(0);
  return (
    <section
      id="cach-tao-thiep"
      className="lovea-process lovea-container"
      aria-labelledby="lovea-process-title"
      data-lovea-region="R07"
    >
      <h2 id="lovea-process-title">
        Quy trình tạo thiệp <br />
        chỉ với 4 bước đơn giản
      </h2>
      <div className="lovea-process-body">
        <ol style={{ "--active-step": active } as CSSProperties}>
          {steps.map((step, index) => (
            <li key={step.title}>
              <button
                className="lovea-step"
                id={`lovea-step-${index}`}
                aria-expanded={index === active}
                aria-controls="lovea-step-detail"
                onClick={() => setActive(index)}
              >
                <span>{index + 1}</span>
                <strong>{step.title}</strong>
              </button>
            </li>
          ))}
        </ol>
        <div
          className="lovea-step-detail"
          id="lovea-step-detail"
          role="region"
          aria-labelledby={`lovea-step-${active}`}
        >
          <span className="lovea-process-current" aria-hidden="true">
            0{active + 1}
          </span>
          <div key={active} className="lovea-step-detail-content">
            <p>{steps[active].text}</p>
            <Link className="lovea-text-link" to={steps[active].to}>
              {steps[active].action}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
