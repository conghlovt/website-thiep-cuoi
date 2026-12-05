import { Link } from "react-router-dom";
import "../../../styles/lovea-account-compact.css";
const copyrightYear = new Date().getFullYear();
export function AccountFooter() {
  return <footer className="lovea-account-footer"><small>© {copyrightYear} Lovea</small><nav aria-label="Thông tin tài khoản"><Link to="/phap-ly?tab=terms">Điều khoản</Link><Link to="/phap-ly?tab=privacy">Bảo mật</Link><Link to="/ho-tro">Hỗ trợ</Link></nav></footer>;
}
