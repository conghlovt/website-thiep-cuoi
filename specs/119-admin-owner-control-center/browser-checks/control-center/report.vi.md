# Kiểm chứng T008 — Cô lập demo Admin

Ngày: 2026-12-06. Kiểm tra cục bộ, không deploy. Đã đọc craft-floor/harden, xem giao diện Admin hiện có ở 1440 px trước sửa và xem kết quả production ở 1440/390 px cùng dark mobile, demo mobile sau sửa.

## Thay đổi

- `fe/admin/src/App.tsx` chỉ lazy import `DemoApp.tsx` khi `import.meta.env.DEV && VITE_ADMIN_DEMO === 'true'`. Toàn bộ router/store/pages cũ nằm sau import này. Không thêm màn đăng nhập giả.
- Production và development mặc định hiển thị Lovea Control Center “Chưa mở truy cập”, giải thích hệ thống bảo vệ tài khoản Owner chưa sẵn sàng. Không có số liệu hoặc thao tác nghiệp vụ.
- Liên kết về website chỉ xuất hiện khi có `VITE_PUBLIC_ORIGIN` HTTP(S) hợp lệ, không user/password. Development mặc định localhost:5183. Production chưa có origin chính thức nên bỏ liên kết; không tự đặt tên miền.
- Demo development có nhãn mô phỏng trên mọi màn hình. Seed gói PREMIUM hiện hành là 299.000 VND theo quyết định Owner; giữ nguyên đơn/giao dịch lịch sử trong seed và dữ liệu localStorage cũ.
- Thêm `npm run verify:production` kiểm artifact JS để chặn demo store, seed và thao tác PAID/refund bị bundle nhầm. README ghi lệnh opt-in và không override NODE_ENV=development khi build production.

## Kết quả

| Kiểm tra | Bằng chứng | Kết quả |
|---|---|---|
| TypeScript và build | `VITE_ADMIN_DEMO=true npm run build` theo cú pháp env PowerShell | PASS; flag demo vẫn không bật production |
| Artifact safety | `npm run verify:production` | PASS; 1 file JS, không demo chunks/store/payment operations |
| Lint | `npm run lint` | PASS |
| Bundle JS | Baseline audit → sau T008 | 447,70 → 224,06 kB; gzip 122,89 → 70,68 kB |
| CSS | Baseline → sau | 36,91 → 38,03 kB; gzip 7,99 → 8,24 kB |
| Playwright Chromium | `control-center.cjs`, Chrome headless | PASS |
| Production direct/deep routes | `/admin`, `/admin/orders/{uuid}`, `/admin/settings/security` × 1440/390 | Gate xuất hiện, không form/button/table hoặc metric giả |
| Network và browser state | Playwright request capture + seeded sentinel | 0 API/demo-module request; localStorage payload cũ giữ nguyên |
| Layout/errors | 1440×900, 390×844 | 0 tràn ngang, 0 page error |
| Accessibility | axe WCAG A/AA/2.1AA, light và dark × 2 viewport | 0 violation trong phạm vi gate |
| Keyboard | Link public ở development mặc định | Tab focus đúng link; computed outline solid |
| Opt-in isolation | Development mặc định `/admin?demo=true` | Query không mở được demo |
| Demo có opt-in | Dev server riêng với VITE_ADMIN_DEMO=true | Mở Tổng quan, có nhãn mô phỏng và UI cũ; seed PREMIUM=299000 |
| Impeccable detector | `control-center-detect.json` | `[]`, 0 findings |

Runner: `node specs/119-admin-owner-control-center/browser-checks/control-center.cjs`. Dùng tạm playwright-core và @axe-core/playwright trong `.tmp-control-center-qa/node_modules`; không thêm dependency vào ứng dụng. Cần production preview ở 5284, default dev ở 5184, opt-in dev ở 5285. Vite dev thứ hai dùng `--bypass-lock` trên cổng riêng; không dừng server hiện có.

Ảnh và JSON ở cùng thư mục: `production-1440.png`, `production-390.png`, `production-dark-1440.png`, `production-dark-390.png`, `development-demo-390.png`, `results.json`.

## Giới hạn

Gate chưa cung cấp authentication, MFA, session hoặc admin API; các task đó vẫn chưa hoàn tất. Dark gate được kiểm bằng selector `data-theme=dark` hiện có và reduced-motion media; gate chưa có nút đổi theme. Viewport mobile là emulation, chưa kiểm thiết bị thật/Safari/Firefox. Không chạy payment/database/OAuth thật, không xác minh mọi UI demo đạt WCAG. Đây là biện pháp đóng quyền truy cập production trong thời gian hoàn thiện bảo mật.
