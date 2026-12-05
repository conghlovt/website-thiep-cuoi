# Research109

Decision: giữ thiết kế hiện tại và sửa theo nguồn bằng chứng. Matrix cơ bản không có overflow, nhưng QR/lời chúc mobile bị ẩn và navigation chưa có fallback. Guide filter giữ activeArticle ngoài tập lọc; support input uncontrolled; legal cast query không validate. Public slug không tìm thấy luôn lấy template đầu. Những nguyên nhân này cần sửa state/semantics, không che bằng CSS.

Decision: native modal + scroll lock dùng counter, giữ chung surface qua Info/Demo. Không dùng thư viện mới hoặc animation điều khiển transform của thiệp. Clipboard dùng canonical route của mẫu và trạng thái lỗi thật. Alias cùng component không cần thiết kế riêng.

Agents hiện bị lỗi giới hạn dịch vụ; root thực hiện audit/tích hợp/QA, parallel hóa tool read-only khi độc lập. Không thử đổi model hoặc mở agent khác để vượt giới hạn.
