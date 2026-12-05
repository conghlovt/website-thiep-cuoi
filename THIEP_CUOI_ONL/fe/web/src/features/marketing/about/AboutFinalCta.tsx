import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
export function AboutFinalCta() {
  return <section className="about-final" aria-labelledby="about-final-title"><div className="about-wrap" data-about-reveal="final"><h2 id="about-final-title">Tạo thiệp cưới online của bạn hôm nay.</h2><p>Mỗi lời mời là một khởi đầu cho hạnh phúc.</p><div className="about-final-actions"><Link className="about-button about-button-ivory" to="/mau-thiep">Khám phá mẫu thiệp <ArrowRight size={14} aria-hidden="true" /></Link><Link className="about-button about-button-outline" to="/dang-ky">Tạo tài khoản</Link></div></div></section>;
}
