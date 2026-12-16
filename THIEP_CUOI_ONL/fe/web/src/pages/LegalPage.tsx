import { usePublicSettings } from '../services/usePublicPlatform';
import { PublicContacts } from '../components/common/ContactLinks';
import { PublicDocumentHero } from "../features/marketing/pages/PublicPageParts";
import { Link, useSearchParams } from 'react-router-dom';
import {
  Cookie,
  CreditCard,
  FileCheck2,
  Lock,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { usePageMetadata } from '../hooks/usePageMetadata';

type LegalTabKey = 'terms' | 'privacy' | 'cookie' | 'refund' | 'ip' | 'contact';

const LEGAL_TABS: { key: LegalTabKey; label: string; icon: typeof Scale }[] = [
  { key: 'terms', label: '5.1. Điều khoản sử dụng', icon: Scale },
  { key: 'privacy', label: '5.2. Chính sách quyền riêng tư', icon: Lock },
  { key: 'cookie', label: '5.3. Chính sách Cookie', icon: Cookie },
  { key: 'refund', label: '5.4. Thanh toán & Hoàn tiền', icon: CreditCard },
  { key: 'ip', label: '5.5. Sở hữu trí tuệ', icon: FileCheck2 },
  { key: 'contact', label: '5.6. Liên hệ & Khiếu nại', icon: ShieldAlert },
];

export function LegalPage() {
  const { data: settings } = usePublicSettings();
  usePageMetadata({
    title: 'Điều khoản sử dụng & Chính sách quyền riêng tư',
    description:
      'Hệ thống văn bản pháp lý minh bạch: Điều khoản sử dụng, Chính sách bảo vệ dữ liệu cá nhân khách mời & RSVP, Chính sách Cookie, Hoàn tiền và Sở hữu trí tuệ.',
    canonicalPath: '/phap-ly',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab: LegalTabKey = LEGAL_TABS.find(tab => tab.key === requestedTab)?.key ?? 'terms';

  const handleSelectTab = (tab: LegalTabKey) => {
    setSearchParams({ tab });
  };

  return (
    <div className="lovea-public-document lovea-public-document--catalog">
      <PublicDocumentHero>
        <span className="lovea-masthead-meta text-xs font-semibold uppercase tracking-widest">
          Minh bạch · An toàn dữ liệu · Tuân thủ pháp luật Việt Nam
        </span>
        <h1 className="mt-2 font-serif-heading text-3xl font-bold text-[#38221c] sm:text-4xl">
          Trung tâm Pháp lý &amp; Quyền riêng tư
        </h1>
        <p className="mt-2 max-w-2xl text-xs text-[#70564b]">
          Cập nhật lần cuối: 03/11/2026 · Áp dụng cho toàn bộ người dùng và khách mời truy cập nền tảng thiệp cưới online Lovea.
        </p>

        {/* Thanh chuyển mục pháp lý */}
        <div className="mt-6 flex flex-wrap gap-2">
          {LEGAL_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                aria-pressed={isActive}
                className={`lovea-document-chip inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#790c24] text-white'
                    : 'border border-[#d9baa6] bg-[#fff8ef] text-[#38221c] hover:border-[#790c24]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

      </PublicDocumentHero>
      <div className="lovea-container lovea-document-body">
        {/* Nội dung từng trang pháp lý theo đúng mục 5 của Quy chuẩn */}
        <div className="mt-8 rounded-2xl border border-[#d9baa6] bg-[#fff8ef] p-6 sm:p-8 text-sm leading-relaxed text-[#38221c]">
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">1. Điều khoản sử dụng dịch vụ</h2>
              <p>
                <strong>Điều kiện tài khoản:</strong> Người dùng đăng ký tài khoản phải cung cấp thông tin chính xác và chịu trách nhiệm bảo mật mật khẩu đăng nhập của mình.
              </p>
              <p>
                <strong>Quyền và trách nhiệm người dùng:</strong> Người dùng được quyền tạo, chỉnh sửa và chia sẻ đường dẫn thiệp cưới phục vụ mục đích cá nhân hợp pháp. Nghiêm cấm sử dụng thiệp cưới để phát tán mã độc, nội dung lừa đảo, giả mạo danh tính hoặc vi phạm thuần phong mỹ tục Việt Nam.
              </p>
              <p>
                <strong>Quản lý nội dung &amp; Khóa tài khoản:</strong> Hệ thống có quyền tạm khóa hoặc gỡ bỏ các trang thiệp vi phạm pháp luật hoặc bị báo cáo lạm dụng spam sau khi đã thông báo cho chủ tài khoản.
              </p>
              <p>
                <strong>Giới hạn trách nhiệm &amp; Hiệu lực:</strong> Mọi thay đổi điều khoản sẽ được thông báo trước ít nhất 07 ngày làm việc trên website trước khi có hiệu lực.
              </p>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">
                2. Chính sách quyền riêng tư &amp; Bảo vệ dữ liệu cá nhân
              </h2>
              <p>
                <strong>Dữ liệu thu thập tối thiểu:</strong> Chúng tôi chỉ thu thập thông tin cần thiết để vận hành dịch vụ gồm: email/họ tên chủ thiệp, nội dung sự kiện cưới, album ảnh tải lên và phản hồi xác nhận tham dự (RSVP) của khách mời.
              </p>
              <p>
                <strong>Bảo vệ danh sách khách mời &amp; RSVP:</strong> Danh sách khách mời, số điện thoại, email và thống kê RSVP tuyệt đối <strong>không mặc định công khai</strong> trên đường dẫn thiệp. Chỉ chủ sở hữu thiệp đã xác thực mới có quyền truy cập.
              </p>
              <p>
                <strong>Xử lý ảnh &amp; Metadata:</strong> Ảnh cưới tải lên được đổi tên bằng định danh ngẫu nhiên (UUID), lưu trữ trên Object Storage an toàn và tự động loại bỏ thông tin định vị EXIF/GPS nhạy cảm.
              </p>
              <p>
                <strong>Quyền xóa dữ liệu:</strong> Chủ thiệp có thể ẩn thiệp, xóa từng khách mời hoặc yêu cầu xóa vĩnh viễn toàn bộ tài khoản và ảnh cưới khỏi hệ thống bất cứ lúc nào.
              </p>
            </div>
          )}

          {activeTab === 'cookie' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">3. Chính sách Cookie</h2>
              <p>
                <strong>Cookie thiết yếu (Essential Cookies):</strong> Được sử dụng để duy trì phiên đăng nhập an toàn (`HttpOnly`, `Secure`, `SameSite`), bảo vệ chống tấn công CSRF và lưu trạng thái bản nháp thiệp cưới.
              </p>
              <p>
                <strong>Cookie phân tích &amp; Tùy chọn:</strong> Giúp ghi nhận ngôn ngữ hiển thị ưu tiên của khách mời (Việt / Anh) và đo lường tốc độ tải trang (Core Web Vitals). Chúng tôi không kích hoạt cookie tiếp thị của bên thứ ba khi chưa có sự đồng ý hợp lệ của người dùng.
              </p>
            </div>
          )}

          {activeTab === 'refund' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">
                4. Chính sách thanh toán, hoàn tiền và hủy dịch vụ
              </h2>
              <p>
                <strong>Giá và kích hoạt dịch vụ:</strong> Các mức giá 0đ, 199.000đ và 299.000đ đã bao gồm đầy đủ thuế phí. Dịch vụ được kích hoạt tự động ngay sau khi giao dịch thanh toán thành công.
              </p>
              <p>
                <strong>Điều kiện nâng cấp:</strong> Khi nâng cấp lên mức dịch vụ cao hơn, bạn chỉ cần thanh toán phần chênh lệch và toàn bộ dữ liệu thiệp, khách mời, đường dẫn đã gửi được giữ nguyên.
              </p>
              <p>
                <strong>Chính sách hoàn tiền:</strong> Hoàn tiền 100%{settings?.refundWindowDays ? " trong vòng " + settings.refundWindowDays + " ngày" : " trong thời hạn ghi trên đơn hàng"} nếu hệ thống gặp lỗi kỹ thuật khiến thiệp không thể xuất bản hoặc xảy ra giao dịch thanh toán trùng lặp. Thời gian xử lý hoàn tiền từ 01 - 03 ngày làm việc.
              </p>
            </div>
          )}

          {activeTab === 'ip' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">
                5. Chính sách nội dung và Sở hữu trí tuệ
              </h2>
              <p>
                <strong>Quyền sở hữu mẫu thiết kế:</strong> Toàn bộ bố cục mẫu thiệp, họa tiết minh họa, hiệu ứng mở phong bì và mã nguồn thuộc bản quyền của nền tảng Lovea. Người dùng được cấp quyền sử dụng để tạo thiệp mời cá nhân.
              </p>
              <p>
                <strong>Quyền sở hữu của người dùng:</strong> Cô dâu chú rể giữ nguyên 100% quyền sở hữu bản quyền đối với toàn bộ hình ảnh cưới, video, nhạc nền riêng và câu chuyện tình yêu do mình tải lên. Chúng tôi không sử dụng ảnh cưới cá nhân của bạn làm mẫu quảng cáo nếu chưa có sự đồng ý bằng văn bản.
              </p>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <h2 className="font-serif-heading text-2xl font-bold">
                6. Thông tin liên hệ và Quy trình giải quyết khiếu nại
              </h2>
              <PublicContacts />
              <ul className="list-disc pl-5 space-y-1">
                <li>Gửi yêu cầu pháp lý và quyền riêng tư tại <Link to="/ho-tro">Hỗ trợ Lovea</Link>.</li>
                <li>Địa chỉ văn phòng: Tầng 12, Tòa nhà Sáng Tạo, Quận 1, TP. Hồ Chí Minh</li>
              </ul>
              <p>
                <strong>Quy trình xử lý khiếu nại:</strong> Mọi khiếu nại về chất lượng dịch vụ, giao dịch thanh toán hoặc bản quyền nội dung được xác nhận tiếp nhận trong vòng 2 giờ và giải quyết dứt điểm trong tối đa 48 giờ làm việc trên tinh thần bảo vệ quyền lợi người tiêu dùng Việt Nam.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

