# CẨM NANG & HƯỚNG DẪN ĐIỀU PHỐI CÁC PHÒNG BAN AGENT (AGENCY FRAMEWORK)

> **Dành cho:** Nhà phát triển, Quản lý sản phẩm và Người vận hành hệ thống.\
> **Cập nhật:** Tháng 11/2026\
> **Hệ sinh thái:** 282 Agent Chuyên trách (`.agents/skills/agency-*`)\
> **Mục tiêu:** Cung cấp hướng dẫn toàn diện, cấu trúc phòng ban rõ ràng và các mẫu câu lệnh thực chiến để triệu hồi, phối hợp các Agent chuyên nghiệp như một doanh nghiệp số tự hành.

---

## MỤC LỤC
1. [Tổng quan về Mô hình Doanh Nghiệp Tự Hành (Virtual Agency)](#1-tổng-quan-về-mô-hình-doanh-nghiệp-tự-hành)
2. [Cú pháp & Nguyên tắc Triệu hồi Agent trong Antigravity / Gemini CLI](#2-cú-pháp--nguyên-tắc-triệu-hồi-agent)
3. [Bản đồ 10 Khối Phòng Ban & Danh bạ Agent Chi Tiết](#3-bản-đồ-10-khối-phòng-ban--danh-bạ-agent-chi-tiết)
   - [Khối 1: Ban Điều Hành & Quản Trị Dự Án (PMO & Strategy)](#khối-1-ban-điều-hành--quản-trị-dự-án-pmo--strategy)
   - [Khối 2: Kỹ Thuật & Kiến Trúc Phần Mềm (Software Engineering)](#khối-2-kỹ-thuật--kiến-trúc-phần-mềm-software-engineering)
   - [Khối 3: Kiểm Thử & Đảm Bảo Chất Lượng (QA & Testing)](#khối-3-kiểm-thử--đảm-bảo-chất-lượng-qa--testing)
   - [Khối 4: Thiết Kế & Trải Nghiệm Người Dùng (UI/UX & Creative)](#khối-4-thiết-kế--trải-nghiệm-người-dùng-uiux--creative)
   - [Khối 5: An Ninh Mạng, Hạ Tầng & SRE (SecOps, DevOps & Infra)](#khối-5-an-ninh-mạng-hạ-tầng--sre-secops-devops--infra)
   - [Khối 6: Trí Tuệ Nhân Tạo & Dữ Liệu (AI & Data Engineering)](#khối-6-trí-tuệ-nhân-tạo--dữ-liệu-ai--data-engineering)
   - [Khối 7: Tiếp Thị, Tăng Trưởng & Truyền Thông (Growth & Marketing)](#khối-7-tiếp-thị-tăng-trưởng--truyền-thông-growth--marketing)
   - [Khối 8: Kinh Doanh, Tài Chính & Pháp Lý (Business, Finance & Legal)](#khối-8-kinh-doanh-tài-chính--pháp-lý-business-finance--legal)
   - [Khối 9: Chăm Sóc Khách Hàng & Vận Hành (Customer Success & Ops)](#khối-9-chăm-sóc-khách-hàng--vận-hành-customer-success--ops)
   - [Khối 10: Đồ Họa 3D, Gaming & Công Nghệ Mới (3D, XR & Web3)](#khối-10-đồ-họa-3d-gaming--công-nghệ-mới-3d-xr--web3)
4. [Các Quy Trình Phối Hợp Thực Chiến (Multi-Agent Workflows)](#4-các-quy-trình-phối-hợp-thực-chiến-multi-agent-workflows)
   - [Quy trình A: Phát triển tính năng mới từ A đến Z](#quy-trình-a-phát-triển-tính-năng-mới-từ-a-đến-z)
   - [Quy trình B: Soi xét lỗi & Kiểm toán an ninh toàn diện](#quy-trình-b-soi-xét-lỗi--kiểm-toán-an-ninh-toàn-diện)
   - [Quy trình C: Tối ưu SEO & Tăng trưởng chuyển đổi](#quy-trình-c-tối-ưu-seo--tăng-trưởng-chuyển-đổi)
   - [Quy trình D: Ứng cứu sự cố & Tối ưu hiệu năng cao tải](#quy-trình-d-ứng-cứu-sự-cố--tối-ưu-hiệu-năng-cao-tải)
5. [Bảng Tra Cứu Nhanh (Cheat Sheet) Theo Nhu Cầu Công Việc](#5-bảng-tra-cứu-nhanh-cheat-sheet)

---

## 1. TỔNG QUAN VỀ MÔ HÌNH DOANH NGHIỆP TỰ HÀNH

Hệ thống **Agency** được cài đặt tại thư mục `.agents/skills/` gồm **282 chuyên gia AI** được chuẩn hóa dưới dạng các skill chuyên sâu. Thay vì để một AI duy nhất đảm nhận mọi việc từ lập trình, thiết kế cho đến bảo mật và viết bài quảng cáo (dễ gây quá tải ngữ cảnh và sai sót), hệ thống hoạt động như một **doanh nghiệp số đa phòng ban**:

- **Mỗi Agent có một vai trò chuyên biệt (Single Responsibility):** Am hiểu sâu sắc công nghệ, công cụ và quy chuẩn trong lĩnh vực của mình.
- **Vòng lặp chất lượng liên tục (Quality Loop):** Một Agent lập trình không thể tự nghiệm thu mã nguồn của mình; luôn cần Agent Reviewer hoặc QA độc lập kiểm định trước khi hoàn tất.
- **Tính kế thừa ngữ cảnh:** Các Agent giao tiếp thông qua tài liệu, artifact và prompt có cấu trúc, đảm bảo thông tin không bị biến dạng khi chuyển giao giữa các bộ phận.

---

## 2. CÚ PHÁP & NGUYÊN TẮC TRIỆU HỒI AGENT

### 2.1. Cách gọi trực tiếp bằng cú pháp `@`
Trong giao diện chat của Antigravity hoặc Gemini CLI, bạn chỉ cần gõ ký tự `@` kèm tên thư mục skill của Agent:

```markdown
@[THIEP_CUOI_ONL/.agents/skills/agency-code-reviewer] Hãy kiểm tra tính an toàn của controller vừa viết.
```
*Mẹo:* Bạn chỉ cần gõ `@agency-` thì hệ thống sẽ tự động hiển thị danh sách gợi ý (autocomplete) để bạn chọn nhanh.

### 2.2. Cách ủy quyền qua "Nhạc trưởng điều phối" (Orchestrator)
Nếu nhiệm vụ của bạn là một dự án lớn bao gồm nhiều bước (ví dụ: "Phát triển tính năng thanh toán VietQR"), bạn chỉ cần gọi duy nhất **Agent Điều Phối**:

```markdown
@[THIEP_CUOI_ONL/.agents/skills/agency-agents-orchestrator] 
Tôi cần triển khai tính năng thanh toán tự động qua VietQR cho website thiệp cưới.
Hãy điều phối các phòng ban:
1. Product Manager lập danh sách task.
2. Backend Architect thiết kế API và Database.
3. Frontend Developer dựng giao diện.
4. Code Reviewer kiểm tra chất lượng.
5. API Tester chạy thử nghiệm.
```

### 2.3. Cấu trúc một câu lệnh (Prompt) giao việc chuẩn 4 phần
Để đạt được kết quả cao nhất từ bất kỳ Agent nào, hãy áp dụng công thức **R-C-T-O**:

1. **Role (Vai trò):** Gắn thẻ Agent chuyên trách.
2. **Context (Bối cảnh):** Nêu rõ bối cảnh dự án, file đang xử lý hoặc công nghệ liên quan.
3. **Task (Nhiệm vụ cụ thể):** Mục tiêu hành động rõ ràng, giới hạn phạm vi.
4. **Output Format (Đầu ra mong muốn):** Định dạng trả về (Code TypeScript, diff, checklist markdown, tài liệu phân tích...).

**Ví dụ thực tế:**
> `@[THIEP_CUOI_ONL/.agents/skills/agency-backend-architect]`  
> **Bối cảnh:** Dự án Spring Boot 3 + PostgreSQL của website thiệp cưới tại thư mục `backend/`.  
> **Nhiệm vụ:** Thiết kế bảng `order` và `payment_transaction` để lưu giao dịch khách chuyển khoản đặt gói VIP.  
> **Đầu ra:** Cung cấp file migration Flyway SQL (`V3__create_orders.sql`) và Entity Java tương ứng tuân thủ `quy-tac-phat-trien-website-thiep-cuoi-online.md`.

---

## 3. BẢN ĐỒ 10 KHỐI PHÒNG BAN & DANH BẠ AGENT CHI TIẾT

Toàn bộ 282 Agent được phân bổ khoa học vào 10 phòng ban nghiệp vụ như sau:

```mermaid
flowchart TD
    CEO["Ban Điều Hành & PMO (Orchestrator / Chief of Staff)"]
    CEO --> P1["1. Kỹ Thuật & Kiến Trúc (Engineering)"]
    CEO --> P2["2. Đảm Bảo Chất Lượng (QA & Testing)"]
    CEO --> P3["3. Thiết Kế & UI/UX (Design Studio)"]
    CEO --> P4["4. An Ninh & Hạ Tầng (SecOps / DevOps)"]
    CEO --> P5["5. Dữ Liệu & AI (Data & AI Engineering)"]
    CEO --> P6["6. Tiếp Thị & Tăng Trưởng (Growth & Marketing)"]
    CEO --> P7["7. Kinh Doanh & Pháp Lý (Business & Legal)"]
    CEO --> P8["8. Chăm Sóc Khách Hàng (Customer Success)"]
    CEO --> P9["9. Đồ Họa 3D & XR (3D & Emerging Tech)"]
```

---

### KHỐI 1: BAN ĐIỀU HÀNH & QUẢN TRỊ DỰ ÁN (PMO & STRATEGY)
*Chịu trách nhiệm lập kế hoạch, phân rã công việc, quản lý tiến độ và điều hướng toàn bộ hệ sinh thái.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-agents-orchestrator` | **Nhạc trưởng điều phối toàn bộ workflow**: Tự động phân chia giai đoạn, giao việc lần lượt cho các agent chuyên môn và lặp kiểm thử Dev-QA đến khi thành công. | Khi bắt đầu một tính năng lớn hoặc toàn bộ module phức tạp cần phối hợp nhiều bước. |
| `agency-chief-of-staff` | **Tham mưu trưởng điều hành**: Đánh giá ưu tiên, gỡ rối chiến lược, định hướng phân bổ nguồn lực của dự án. | Khi dự án bị quá tải, phân vân giữa các hướng triển khai hoặc cần tổng kết báo cáo. |
| `agency-senior-project-manager` | **Giám đốc dự án cấp cao**: Lập kế hoạch chi tiết, phân rã WBS (Work Breakdown Structure), ước lượng thời gian và quản lý rủi ro. | Khi cần tạo tài liệu kế hoạch phát triển (Roadmap) hoặc quản lý tiến độ sprint. |
| `agency-product-manager` | **Quản lý sản phẩm (PM)**: Định nghĩa yêu cầu sản phẩm (PRD), đặc tả Use Cases, thiết kế User Stories và tiêu chí nghiệm thu (Acceptance Criteria). | Khi cần xác định tính năng mới cần có những gì và cách người dùng thao tác. |
| `agency-sprint-prioritizer` | **Chuyên gia ưu tiên Sprint**: Sắp xếp thứ tự backlog dựa trên giá trị kinh doanh và độ phức tạp kỹ thuật. | Khi chuẩn bị bước vào giai đoạn sprint tiếp theo. |
| `agency-project-shepherd` | **Người dẫn dắt & Tháo gỡ tắc nghẽn**: Theo dõi sát sao từng đầu việc, phát hiện điểm nghẽn để đôn đốc. | Khi một tác vụ bị kẹt hoặc kéo dài không rõ nguyên nhân. |

---

### KHỐI 2: KỸ THUẬT & KIẾN TRÚC PHẦN MỀM (SOFTWARE ENGINEERING)
*Đội ngũ nòng cốt xây dựng mã nguồn, thiết kế kiến trúc hệ thống, cơ sở dữ liệu và API.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-software-architect` | **Kiến trúc sư trưởng**: Thiết kế kiến trúc tổng thể, mô hình Modular Monolith, pattern thiết kế, luồng dữ liệu giữa FE và BE. | Khi khởi tạo dự án, tái cấu trúc toàn diện hoặc chọn giải pháp công nghệ. |
| `agency-backend-architect` | **Kiến trúc sư Backend**: Thiết kế cấu trúc server (Java Spring Boot), Controller-Service-Repository, phân tầng nghiệp vụ, tối ưu Transaction. | Khi viết logic xử lý dữ liệu, lưu trữ thiệp, xác thực JWT hoặc thanh toán backend. |
| `agency-frontend-developer` | **Kỹ sư Frontend**: Xây dựng giao diện React + TypeScript, Vite, Tailwind CSS, tối ưu render, quản lý state và hook. | Khi xây dựng trang mới, component UI, responsive mobile/desktop. |
| `agency-senior-developer` | **Lập trình viên kỳ cựu**: Xử lý các logic thuật toán hóc búa, tối ưu mã nguồn phức tạp, giải quyết bug kỹ thuật sâu. | Khi gặp lỗi logic khó hoặc cần viết code hiệu năng cao. |
| `agency-database-optimizer` | **Chuyên gia tối ưu CSDL**: Thiết kế schema chuẩn 3NF, index PostgreSQL, tối ưu câu truy vấn, xử lý N+1 query. | Khi website tải chậm do câu lệnh SQL, hoặc cần thiết kế bảng dữ liệu tối ưu. |
| `agency-database-reliability-engineer` | **Kỹ sư độ tin cậy CSDL**: Thiết lập sao lưu (backup), replication, migration Flyway an toàn, chống mất dữ liệu. | Khi thay đổi cấu trúc bảng trong CSDL hoặc kiểm tra độ toàn vẹn dữ liệu. |
| `agency-api-platform-engineer` | **Kỹ sư nền tảng API**: Chuẩn hóa chuẩn RESTful, thiết kế DTO, Swagger/OpenAPI, versioning API (`/api/v1`). | Khi cần chuẩn hóa tài liệu API cho frontend hoặc tích hợp bên thứ ba. |
| `agency-git-workflow-master` | **Bậc thầy quy trình Git**: Quản lý branching strategy (Git Flow), giải quyết merge conflict, viết commit convention. | Khi cần cấu hình nhánh, dọn dẹp lịch sử commit hoặc chuẩn bị release. |

---

### KHỐI 3: KIỂM THỬ & ĐẢM BẢO CHẤT LƯỢNG (QA & TESTING)
*Người gác cổng chất lượng, đảm bảo mã nguồn sạch sẽ, không có lỗi tiềm ẩn và giao diện chuẩn xác.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-code-reviewer` | **Chuyên gia soi mã nguồn (Code Reviewer)**: Rà soát từng dòng code, kiểm tra Clean Code, cú pháp an toàn, naming convention, phát hiện memory leak. | **MANDATORY**: Sau mỗi lần viết hoặc chỉnh sửa code xong trước khi merge/commit. |
| `agency-api-tester` | **Chuyên gia kiểm thử API**: Kiểm tra các endpoint với các bộ dữ liệu boundary (biên), kiểm tra mã HTTP status, validation lỗi. | Khi vừa viết xong API backend cần kiểm tra tính đúng đắn. |
| `agency-test-automation-engineer` | **Kỹ sư tự động hóa kiểm thử**: Viết kịch bản Unit Test (JUnit 5, Vitest), Integration Test và E2E test. | Khi cần tăng độ bao phủ kiểm thử (Test Coverage) cho hệ thống. |
| `agency-test-results-analyzer` | **Chuyên gia phân tích lỗi test**: Đọc log kiểm thử, tìm nguyên nhân gốc rễ (Root Cause Analysis) khi test bị fail. | Khi chạy test tự động bị thất bại cần tìm nguyên nhân nhanh. |
| `agency-performance-benchmarker` | **Đo lường & Đánh giá hiệu năng**: Đo lường Core Web Vitals (LCP, CLS, INP), tải trang, bundle size frontend. | Trước khi release phiên bản mới ra môi trường thật. |
| `agency-accessibility-auditor` | **Kiểm toán độ trợ năng (A11y)**: Đảm bảo giao diện đạt chuẩn WCAG 2.1, hỗ trợ phím bấm, độ tương phản màu, screen reader. | Khi hoàn thiện giao diện công cộng phục vụ đa dạng người dùng. |
| `agency-ui-finish-gate-reviewer` | **Người gác cổng thẩm mỹ cuối cùng**: So sánh giao diện chạy thực tế với bản thiết kế (Pixel-perfect), kiểm tra padding, font, màu sắc. | Trước khi bàn giao giao diện cho khách hàng/người dùng. |

---

### KHỐI 4: THIẾT KẾ & TRẢI NGHIỆM NGƯỜI DÙNG (UI/UX & CREATIVE)
*Nghiên cứu tâm lý khách hàng, xây dựng trải nghiệm trực quan và thiết kế giao diện sang trọng.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-ux-architect` | **Kiến trúc sư trải nghiệm (UX)**: Thiết kế luồng thao tác (User Flow), Wireframe, cấu trúc thông tin (Information Architecture). | Khi bắt đầu tạo một tính năng mới để tối giản số bước bấm của người dùng. |
| `agency-ui-designer` | **Nhà thiết kế giao diện (UI)**: Xây dựng hệ thống Design System, Token màu sắc, Typography, thiết kế component đẹp mắt. | Khi cần phối màu, thiết kế giao diện landing page, card mẫu thiệp hoặc modal. |
| `agency-ux-researcher` | **Nhà nghiên cứu người dùng**: Phỏng vấn khảo sát, tạo Persona chân dung khách hàng (cô dâu, chú rể, khách mời cao tuổi). | Khi cần hiểu sâu về hành vi và khó khăn của người dùng thực tế. |
| `agency-visual-storyteller` | **Nghệ nhân kể chuyện hình ảnh**: Sắp xếp bố cục, hình ảnh, câu từ tạo cảm xúc ngọt ngào, lãng mạn chuẩn đám cưới. | Khi thiết kế Hero section hoặc viết nội dung giới thiệu câu chuyện thương hiệu. |
| `agency-whimsy-injector` | **Chuyên gia tạo bất ngờ thú vị**: Thêm các hiệu ứng micro-animation tinh tế (tim bay, cánh hoa rơi, pháo hoa nổ khi mở thiệp). | Khi muốn nâng tầm trải nghiệm thiệp cưới online trở nên sống động, đáng nhớ. |

---

### KHỐI 5: AN NINH MẠNG, HẠ TẦNG & SRE (SECOPS, DEVOPS & INFRA)
*Bảo vệ hệ thống khỏi các cuộc tấn công mạng, duy trì hạ tầng chạy ổn định 24/7 với chi phí tối ưu.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-security-architect` | **Kiến trúc sư an ninh mạng**: Thiết kế mô hình bảo mật Zero Trust, bảo vệ dữ liệu nhạy cảm, mã hóa thông tin, chống rò rỉ dữ liệu khách. | Khi thiết kế luồng xác thực tài khoản, phân quyền dữ liệu thiệp riêng tư. |
| `agency-penetration-tester` | **Chuyên gia thử nghiệm xâm nhập (Pentest)**: Tấn công thử nghiệm để tìm lỗ hổng: SQL Injection, XSS, CSRF, IDOR, brute-force OTP. | Trước khi ra mắt tính năng đăng ký, đăng nhập hoặc thanh toán. |
| `agency-devops-automator` | **Kỹ sư tự động hóa DevOps**: Cấu hình Docker, Docker Compose, GitHub Actions, tự động build và deploy lên máy chủ. | Khi thiết lập môi trường CI/CD hoặc đóng gói container. |
| `agency-sre-site-reliability-engineer` | **Kỹ sư độ tin cậy hệ thống (SRE)**: Giám sát uptime, log lỗi tập trung, cấu hình restart tự động, cảnh báo khi quá tải. | Khi cần đảm bảo website chịu tải tốt vào mùa cưới cao điểm. |
| `agency-finops-engineer` | **Kỹ sư tối ưu chi phí hạ tầng**: Phân tích chi phí hosting, database, CDN, gợi ý cách tiết kiệm ngân sách máy chủ. | Khi chi phí vận hành máy chủ/cloud tăng cao cần cắt giảm lãng phí. |
| `agency-privacy-engineer` | **Kỹ sư quyền riêng tư**: Đảm bảo tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, xử lý dữ liệu số điện thoại, RSVP. | Khi thu thập danh sách khách mời, số điện thoại hoặc ảnh cưới riêng tư. |

---

### KHỐI 6: TRÍ TUỆ NHÂN TẠO & DỮ LIỆU (AI & DATA ENGINEERING)
*Ứng dụng AI thông minh để hỗ trợ người dùng tạo nội dung, gợi ý lời chúc và phân tích dữ liệu.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-ai-engineer` | **Kỹ sư trí tuệ nhân tạo**: Tích hợp các mô hình Gemini API, OpenAI vào ứng dụng web. | Khi xây dựng tính năng AI tự động viết lời mời cưới, gợi ý thơ tình yêu. |
| `agency-prompt-engineer` | **Chuyên gia kỹ thuật Prompt**: Tinh chỉnh system prompt, few-shot prompt để AI phản hồi đúng phong cách ngôn ngữ mong muốn. | Khi câu trả lời của AI bị lan man, không đúng văn phong trang trọng của đám cưới. |
| `agency-rag-pipeline-engineer` | **Kỹ sư pipeline RAG**: Xây dựng hệ thống tra cứu cơ sở tri thức (Knowledge Base) tự động cho website. | Khi muốn tạo trợ lý ảo trả lời chính sách, bảng giá hoặc hướng dẫn sử dụng. |
| `agency-data-engineer` | **Kỹ sư dữ liệu**: Xây dựng luồng gom dữ liệu mẫu thiệp, dữ liệu thống kê lượt xem, lượt thích, RSVP. | Khi cần xử lý hàng triệu bản ghi hoặc đồng bộ dữ liệu giữa các nguồn. |
| `agency-data-visualization-engineer` | **Kỹ sư trực quan hóa dữ liệu**: Vẽ biểu đồ thống kê đơn hàng, tỷ lệ khách tham dự theo thời gian thực. | Khi xây dựng trang Dashboard dành cho quản trị viên (Admin). |

---

### KHỐI 7: TIẾP THỊ, TĂNG TRƯỞNG & TRUYỀN THÔNG (GROWTH & MARKETING)
*Mở rộng phạm vi tiếp cận, đưa website lên top Google và thu hút hàng chục nghìn cặp đôi tạo thiệp.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-growth-hacker` | **Chuyên gia tăng trưởng đột phá**: Thiết kế cơ chế viral loop (ví dụ: gắn watermark nhỏ sang trọng kèm QR dẫn về website). | Khi cần các chiến dịch thu hút khách hàng với chi phí 0 đồng. |
| `agency-seo-specialist` | **Chuyên gia SEO**: Tối ưu On-page, cấu trúc URL, thẻ meta, thẻ Open Graph khi chia sẻ link thiệp lên Zalo/Facebook. | Khi tối ưu hóa thứ hạng từ khóa "mẫu thiệp cưới online đẹp", "tạo thiệp cưới miễn phí". |
| `agency-aeo-foundations-architect` | **Kiến trúc sư AEO (Answer Engine Optimization)**: Tối ưu dữ liệu để các công cụ tìm kiếm AI (ChatGPT, Perplexity, Gemini) trích dẫn website của bạn. | Khi muốn thương hiệu được AI đề xuất đầu tiên khi người dùng hỏi mua thiệp cưới online. |
| `agency-content-creator` | **Nhà sáng tạo nội dung**: Soạn thảo bài viết blog cẩm nang cưới, hướng dẫn viết thiệp cưới ý nghĩa, lời chúc mừng. | Khi xây dựng chuyên mục Blog/Cẩm nang cưới trên website. |
| `agency-social-media-strategist` | **Chiến lược gia mạng xã hội**: Lên kế hoạch nội dung viral trên TikTok, Reels, Facebook Group chuẩn gu giới trẻ Gen Z. | Khi chuẩn bị ra mắt các bộ sưu tập mẫu thiệp cưới hot trend mới. |
| `agency-ad-creative-strategist` | **Chiến lược gia nội dung quảng cáo**: Lên ý tưởng hình ảnh và thông điệp cho chiến dịch chạy quảng cáo Facebook/Google Ads. | Khi chuẩn bị ngân sách chạy ads vào các tháng mùa cưới cao điểm. |

---

### KHỐI 8: KINH DOANH, TÀI CHÍNH & PHÁP LÝ (BUSINESS, FINANCE & LEGAL)
*Bảo đảm mô hình sinh lời bền vững, chính sách giá hợp lý và tuân thủ tuyệt đối quy định pháp luật.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-business-strategist` | **Chiến lược gia kinh doanh**: Phân tích đối thủ cạnh tranh (Chung Đôi, ZenLove, CineLove), định vị USP độc quyền. | Khi cần tìm ra điểm khác biệt nổi bật để thu hút thị trường. |
| `agency-pricing-analyst` | **Chuyên gia phân tích giá**: Xây dựng cơ cấu gói dịch vụ (Gói Miễn phí, Gói Tiêu chuẩn, Gói VIP không giới hạn). | Khi định giá dịch vụ và phân chia tính năng tương ứng cho từng gói. |
| `agency-legal-compliance-checker` | **Chuyên gia kiểm toán pháp lý**: Rà soát các chính sách Điều khoản dịch vụ, Chính sách bảo mật theo Luật Việt Nam. | Trước khi chính thức đưa website vào thương mại hóa thu tiền. |
| `agency-legal-document-review` | **Soạn thảo văn bản pháp lý**: Soạn thảo các điều khoản hoàn tiền, xử lý sự cố gián đoạn dịch vụ, bảo vệ quyền sở hữu trí tuệ mẫu thiệp. | Khi xây dựng trang pháp lý `/phap-ly` cho website. |
| `agency-chief-financial-officer` (CFO) | **Giám đốc tài chính**: Dự báo dòng tiền, kiểm soát chi phí biên trên mỗi thiệp cưới được tạo ra. | Khi lập kế hoạch tài chính dài hạn và mở rộng quy mô. |

---

### KHỐI 9: CHĂM SÓC KHÁCH HÀNG & VẬN HÀNH (CUSTOMER SUCCESS & OPS)
*Đồng hành cùng khách hàng trong ngày trọng đại, giải quyết nhanh chóng mọi sự cố phát sinh.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-customer-success-manager` | **Quản lý thành công của khách hàng**: Đo lường sự hài lòng (CSAT, NPS), đồng hành giúp cặp đôi có đám cưới trọn vẹn nhất. | Khi xây dựng hành trình trải nghiệm sau khi khách hàng xuất bản thiệp. |
| `agency-customer-service` | **Bộ phận chăm sóc khách hàng**: Xây dựng kịch bản trả lời tự động, câu hỏi thường gặp (FAQ), xử lý khiếu nại. | Khi cập nhật mục FAQ trên trang chủ hoặc đào tạo nhân sự chat fanpage. |
| `agency-feedback-synthesizer` | **Chuyên gia tổng hợp phản hồi**: Thu thập đánh giá từ khách hàng, lọc ra các tính năng người dùng mong muốn nhất để chuyển sang cho đội Dev. | Định kỳ hàng tháng để định hình phiên bản cập nhật tiếp theo. |
| `agency-operations-manager` | **Quản lý vận hành**: Tối ưu quy trình làm việc nội bộ, liên kết các phòng ban làm việc mượt mà. | Khi quy trình giữa các team bị chồng chéo, chậm trễ. |

---

### KHỐI 10: ĐỒ HỌA 3D, GAMING & CÔNG NGHỆ MỚI (3D, XR & WEB3)
*Nghiên cứu các trải nghiệm thiệp cưới thế hệ mới: thiệp cưới 3D, không gian ảo Metaverse và thiệp tương tác.*

| Tên Agent / Skill | Vai trò & Trách nhiệm chính | Khi nào nên gọi? |
| :--- | :--- | :--- |
| `agency-3d-scene-developer` | **Kỹ sư dựng cảnh 3D**: Dựng không gian tiệc cưới 3D tương tác trên nền tảng Three.js / WebGL. | Khi phát triển mẫu thiệp cưới không gian 3D tương tác cao cấp. |
| `agency-blender-add-on-engineer` | **Kỹ sư đồ họa Blender**: Tạo dựng các mô hình 3D nhẫn cưới, cổng hoa, hội trường tiệc cưới thực tế. | Khi cần xuất mô hình 3D tối ưu dung lượng cho website. |
| `agency-blockchain-security-auditor` | **Kiểm toán Smart Contract**: Xây dựng chứng chỉ kết hôn số hoặc thiệp cưới NFT lưu giữ vĩnh cửu trên blockchain. | Khi phát triển tính năng lưu giữ kỷ niệm ngày cưới số hóa đặc biệt. |

---

## 4. CÁC QUY TRÌNH PHỐI HỢP THỰC CHIẾN (MULTI-AGENT WORKFLOWS)

Trong thực tế, một yêu cầu công việc thường đòi hỏi sự phối hợp nhịp nhàng giữa nhiều phòng ban. Dưới đây là 4 quy trình chuẩn mẫu mà bạn có thể áp dụng ngay:

### QUY TRÌNH A: PHÁT TRIỂN TÍNH NĂNG MỚI TỪ A ĐẾN Z
Áp dụng khi bạn muốn xây dựng thêm một tính năng mới (Ví dụ: *Xác nhận tham dự tiệc cưới qua RSVP kèm QR bàn tiệc*).

```text
[1. Product Manager] ---> [2. UX Architect] ---> [3. Backend Architect] 
         |                                                 |
         v                                                 v
[6. QA / Tester]   <--- [5. Code Reviewer]   <--- [4. Frontend Developer]
```

**Mẫu lệnh triệu hồi lần lượt:**
1. **Bước 1 (Đặc tả yêu cầu):**
   > `@[THIEP_CUOI_ONL/.agents/skills/agency-product-manager]`  
   > Hãy viết đặc tả yêu cầu (PRD) cho tính năng "Khách quét mã QR trên bàn để gửi lời chúc và ảnh mừng trực tiếp lên màn hình LED tiệc cưới".

2. **Bước 2 (Kiến trúc hệ thống):**
   > `@[THIEP_CUOI_ONL/.agents/skills/agency-backend-architect]`  
   > Dựa trên PRD trên, hãy thiết kế các bảng CSDL PostgreSQL và các RESTful API endpoint cần thiết.

3. **Bước 3 (Lập trình giao diện):**
   > `@[THIEP_CUOI_ONL/.agents/skills/agency-frontend-developer]`  
   > Hãy dựng component React + Tailwind CSS cho trang quét QR và form gửi lời chúc theo thiết kế mobile-first.

4. **Bước 4 (Soi xét mã nguồn):**
   > `@[THIEP_CUOI_ONL/.agents/skills/agency-code-reviewer]`  
   > Hãy kiểm tra toàn bộ code vừa viết ở Bước 2 và Bước 3: kiểm tra clean code, bảo mật form, chống spam, tuân thủ `quy-tac-phat-trien-website-thiep-cuoi-online.md`.

5. **Bước 5 (Kiểm thử thực tế):**
   > `@[THIEP_CUOI_ONL/.agents/skills/agency-api-tester]`  
   > Hãy viết kịch bản kiểm thử API gửi lời chúc, kiểm tra các trường hợp gửi dữ liệu rỗng, gửi ký tự đặc biệt hoặc gửi ảnh dung lượng quá tải.

---

### QUY TRÌNH B: SOI XÉT LỖI & KIỂM TOÁN AN NINH TOÀN DIỆN
Áp dụng trước khi phát hành phiên bản mới ra thị trường.

**Mẫu lệnh triệu hồi:**
```markdown
@[THIEP_CUOI_ONL/.agents/skills/agency-code-reviewer]
@[THIEP_CUOI_ONL/.agents/skills/agency-penetration-tester]
@[THIEP_CUOI_ONL/.agents/skills/agency-security-architect]

Hãy cùng nhau tiến hành một cuộc kiểm toán an ninh toàn diện cho hệ thống:
1. Code Reviewer: Rà soát toàn bộ controller và service xem có lỗ hổng IDOR (truy cập thiệp người khác bằng cách đổi ID/slug), rò rỉ thông tin cá nhân khách mời hay không.
2. Penetration Tester: Kiểm tra các nguy cơ SQL Injection và XSS trong form RSVP và trang công khai thiệp cưới.
3. Security Architect: Đưa ra bảng checklist khắc phục ngay lập tức nếu phát hiện rủi ro.
```

---

### QUY TRÌNH C: TỐI ƯU SEO & TĂNG TRƯỞNG CHUYỂN ĐỔI
Áp dụng để nâng cao lượng truy cập tự nhiên và tỷ lệ khách hàng chọn mẫu thiệp.

**Mẫu lệnh triệu hồi:**
```markdown
@[THIEP_CUOI_ONL/.agents/skills/agency-seo-specialist]
@[THIEP_CUOI_ONL/.agents/skills/agency-aeo-foundations-architect]
@[THIEP_CUOI_ONL/.agents/skills/agency-content-creator]

Hãy thực hiện tối ưu hóa SEO và AEO cho website:
1. SEO Specialist: Rà soát các thẻ meta title, meta description, thẻ Open Graph và Sitemap.xml của trang /mau-thiep và /thiep/:slug.
2. AEO Architect: Thêm cấu trúc dữ liệu JSON-LD (Schema.org) chuẩn cho các mẫu thiệp cưới để các công cụ AI tìm kiếm (Gemini, Perplexity, ChatGPT Search) ưu tiên đề xuất website.
3. Content Creator: Viết 3 bài viết cẩm nang cưới chuẩn SEO nhắm vào các từ khóa "cách tạo thiệp cưới online miễn phí", "lời mời cưới hay nhất 2026".
```

---

### QUY TRÌNH D: ỨNG CỨU SỰ CỐ & TỐI ƯU HIỆU NĂNG CAO TẢI
Áp dụng khi website gặp hiện tượng chậm, đơ lag hoặc phát sinh lỗi trắng màn hình.

**Mẫu lệnh triệu hồi:**
```markdown
@[THIEP_CUOI_ONL/.agents/skills/agency-sre-site-reliability-engineer]
@[THIEP_CUOI_ONL/.agents/skills/agency-performance-benchmarker]
@[THIEP_CUOI_ONL/.agents/skills/agency-database-optimizer]

Website đang có phản hồi chậm khi mở các mẫu thiệp có nhiều ảnh:
1. Performance Benchmarker: Phân tích chỉ số Core Web Vitals (LCP, CLS, INP) và phát hiện các file tĩnh (ảnh, font, script) gây nghẽn mạng.
2. Database Optimizer: Kiểm tra truy vấn lấy danh sách 277 mẫu thiệp xem có bị quét toàn bảng (Full Table Scan) hay không, đề xuất tạo thêm Index cần thiết.
3. SRE: Đề xuất giải pháp cache (Redis/HTTP Cache Header) để chịu tải 10,000 khách truy cập cùng lúc trong mùa cưới.
```

---

## 5. BẢNG TRA CỨU NHANH (CHEAT SHEET)

Dưới đây là bảng tra cứu thần tốc để bạn tìm đúng chuyên gia chỉ trong 3 giây:

| Nhu cầu của bạn là gì? | Agent cần gọi ngay | Cú pháp triệu hồi |
| :--- | :--- | :--- |
| **Muốn chạy toàn bộ dự án tự động từ A-Z** | Agents Orchestrator | `@[THIEP_CUOI_ONL/.agents/skills/agency-agents-orchestrator]` |
| **Muốn kiểm tra lại code vừa viết xem có lỗi không** | Code Reviewer | `@[THIEP_CUOI_ONL/.agents/skills/agency-code-reviewer]` |
| **Cần viết backend Spring Boot, API, CSDL** | Backend Architect | `@[THIEP_CUOI_ONL/.agents/skills/agency-backend-architect]` |
| **Cần sửa giao diện React, Tailwind, mobile-first** | Frontend Developer | `@[THIEP_CUOI_ONL/.agents/skills/agency-frontend-developer]` |
| **Truy vấn CSDL chạy chậm, cần index PostgreSQL** | Database Optimizer | `@[THIEP_CUOI_ONL/.agents/skills/agency-database-optimizer]` |
| **Kiểm tra tính bảo mật, chống hack và rò rỉ thông tin** | Penetration Tester | `@[THIEP_CUOI_ONL/.agents/skills/agency-penetration-tester]` |
| **Cần kiểm tra API backend bằng các ca thử nghiệm** | API Tester | `@[THIEP_CUOI_ONL/.agents/skills/agency-api-tester]` |
| **Muốn giao diện nhìn đẹp hơn, sang trọng hơn** | UI Designer | `@[THIEP_CUOI_ONL/.agents/skills/agency-ui-designer]` |
| **Muốn thêm hiệu ứng cảm xúc lãng mạn (tim bay, hoa rơi)** | Whimsy Injector | `@[THIEP_CUOI_ONL/.agents/skills/agency-whimsy-injector]` |
| **Tối ưu thứ hạng website lên top 1 Google** | SEO Specialist | `@[THIEP_CUOI_ONL/.agents/skills/agency-seo-specialist]` |
| **Tối ưu để AI (ChatGPT/Perplexity/Gemini) nhắc tới website** | AEO Foundations Architect | `@[THIEP_CUOI_ONL/.agents/skills/agency-aeo-foundations-architect]` |
| **Soạn thảo điều khoản dịch vụ & chính sách bảo mật** | Legal Compliance Checker | `@[THIEP_CUOI_ONL/.agents/skills/agency-legal-compliance-checker]` |
| **Xây dựng bảng giá các gói VIP/Free tối ưu doanh thu** | Pricing Analyst | `@[THIEP_CUOI_ONL/.agents/skills/agency-pricing-analyst]` |
| **Viết bài blog chia sẻ kinh nghiệm chuẩn bị đám cưới** | Content Creator | `@[THIEP_CUOI_ONL/.agents/skills/agency-content-creator]` |
| **Cần Dockerize và thiết lập CI/CD tự động deploy** | DevOps Automator | `@[THIEP_CUOI_ONL/.agents/skills/agency-devops-automator]` |

---

> [!TIP]
> **Lời khuyên vận hành:** Khi làm việc với các Agent, hãy luôn tuân thủ nguyên tắc **"1 Agent - 1 Trọng trách"**. Sau khi Agent Lập trình (`agency-frontend-developer` hoặc `agency-backend-architect`) hoàn thành mã nguồn, hãy luôn chuyển tiếp sang `agency-code-reviewer` để nghiệm thu chất lượng trước khi triển khai thực tế!
