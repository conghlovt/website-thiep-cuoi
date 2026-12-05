# Spec Kit convergence109 — 05/12/2026

Đối chiếu source hiện tại với spec/plan/tasks và constitution, không dùng Git diff hoặc checkbox làm bằng chứng. Không thêm phase rỗng khi không có thiếu sót cần xây dựng trong phạm vi.

| Yêu cầu | Source / bằng chứng |
|---|---|
| FR001 / SC001 | AppRouter/dashboard inventory;26màn hình×5viewport +alias/tab/state checks; PRODUCT frontend scope. |
| FR002 | issues.vi.md11finding có severity/root cause/source/task/evidence; detector trước/toàn source và sau/component mới. |
| FR003 | Các sửa scoped; không đổi ảnh/nội dung/engine template, marquee/controller; TemplateCard chỉ sửa số liệu fallback, catalogData chỉ guide/plan copy. |
| FR004 | Guide filtered selection, Support controlled/reset16px, Legal validated tab;58scenario checks. |
| FR005 | usePageMetadata Lovea/current origin, MyPages copy; kiểm tra title/canonical; provider labels giữ. |
| FR006 | ModalSurface/native stack/scroll/focus/iframe/Escape; Info/Demo stable surface; nested wish form vàpanel tests. |
| FR007 / SC002 | Header dưới1360, sheet dưới1024, toolbar44px, iframe giữ nguyên qua resize/panel;8viewport preview +matrix. |
| FR008 | Canonical template route +QR/read-onlyURL, clipboard success/denied, demo labels và chặn gửi thật. |
| FR009 / SC004 | PublicRouteState, viewer missing/network/retry/loadedSlug; templateIdentity alias/snapshot/exact UUID+source;14identity checks mỗi browser. |
| FR010 |130measurements +58scenarios +14identity checks mỗi Chrome/Edge; long/empty/error/touch/keyboard/reduced-motion. |
| FR011 | Tất cả QA dùng profile riêng, mock account/API và block writes;35save regression; không OAuth/publish/backend mutation. |
| FR012 / SC005 | Spec/plan/tasks/checklist/issue/report/ảnh/gallery, build/lint/integrity/detector, Graphify/export và link check. |

US1–US3 và SC001–005 được bao phủ theo các phạm vi đã nêu. Không còn missing/partial/contradiction cần bổ sung task triển khai109.20task đã được xử lý,2task cuối bổ sung theo finding mới trong vòng kiểm tra. Việc sửa code/cập nhật tài liệu thuộc implementation; convergence chỉ đối chiếu và không sửa source.

Gate toàn repository vẫn không đạt do5lỗi baseline, được ghi rõ thay vì sửa constitution hoặc phục hồi tài nguyên ngoài phạm vi. Không có bằng chứng thiết bị vật lý/Firefox/WebKit hoặc mọi157nội dung thiệp; không coi các giới hạn này là đã kiểm chứng.
