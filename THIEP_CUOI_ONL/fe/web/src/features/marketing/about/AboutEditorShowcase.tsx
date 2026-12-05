import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { LoveaImage } from "../LoveaImage";
import { ABOUT_MEDIA } from "./AboutCinematicHero";
const editorColors = ["#991b1b", "#e11d48", "#b45309", "#1e3a8a", "#065f46", "#5b21b6"];
export function AboutEditorShowcase() {
  return <section className="about-editor" aria-labelledby="about-editor-title"><div className="about-wrap about-editor-inner">
    <div className="about-editor-copy" data-about-reveal="copy"><h2 id="about-editor-title">Từ một ý tưởng,<br />đến lời mời của hai bạn.</h2><p>Chỉ vài thao tác đơn giản, bạn đã có thể tạo nên một tấm thiệp cưới mang đậm dấu ấn cá nhân, từ thiết kế, phong cách đến từng chi tiết nhỏ.</p><Link className="about-button" to="/mau-thiep">Bắt đầu tạo thiệp <ArrowRight size={15} aria-hidden="true" /></Link></div>
    <figure className="about-editor-scene" data-about-reveal="editor">
      <div className="about-laptop"><div className="about-laptop-screen"><LoveaImage src={ABOUT_MEDIA + "editor-real.webp"} width="1600" height="1000" loading="lazy" alt="Giao diện chỉnh sửa thiệp Lovea thật: thông tin lịch cưới, bản xem trước và công cụ hoàn thiện thiệp" /></div><div className="about-laptop-base" aria-hidden="true" /></div>
      <div className="about-editor-palette" aria-hidden="true"><div className="about-palette-dots">{editorColors.map(color => <span key={color} style={{ background: color }} />)}</div><div className="about-palette-layouts"><span /><span /><span /></div></div>
    </figure>
  </div></section>;
}
