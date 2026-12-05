# Implementation Plan — Home reference106

Date:2026-12-04. Spec:spec.md. Nhánh hiện tại được giữ, setup-plan chỉ phân giải feature directory.

## Summary / technical context
React19/TypeScript7/Vite8/React Router7/Lucide hiện có. Không dependency mới, backend/API/database/auth/catalog không đổi. Trang Home nhận layout mới theo ảnh đã khóa. Header shared chỉ thêm class Home; brand icon/wordmark được cân geometry có kiểm tra các route khác. Footer Home variant riêng, không newsletter/social giả.

## Constitution check
Feature-sliced `features/marketing/home`; entry chỉ ghép sections và metadata. Semantic HTML, AA contrast, focus/touch44px/reduced-motion. Không số liệu giả. Không thay marquee/preview. Build/lint/visual/integrity checks; báo lỗi nền repository riêng, không tự sửa archives.

## Research decisions
Ảnh tham chiếu và prompt là authority. Dùng palette Wine/Ivory và Lovea Display/Inter hiện có, serif italic. Hero poster CL122 sạch, bố cục40/60 blend như ảnh; không video assets nên không player/play/thời lượng giả. Editor screenshot thật sạch từ spec098. Giá thật0/199k/299k,157 weddingtemplates; không rating/customercount. Thay vị trí reviews bằng3case thiết kế thật có nhãn Thiệp mẫu. Event chưa có mẫu có Sắp ra mắt. Footer5cột, cột cập nhật dẫn tài nguyên thật thay form không backend.

Vault được tham khảo README, design-system, motion-system, html-semantics và QA. Yêu cầu springs-only/đổi binding không áp dụng vì xung đột bảo toàn marquee và cấm dependency mới; dùng WAAPI/observer có sẵn, không can thiệp motion frozen. Không nhập/install vault hoặc ghi đè AGENTS.

## Architecture / touch points
- HomePage.tsx: chỉ ghép Hero mới, Intro, LoveaCollections nguyên, Editor/Benefits/Process/Events/Pricing/Stories/Faq/Final, hook reveal an toàn.
- LoveaHero.tsx: thay bố cục Home đang dùng độc quyền, poster và real demo CTA.
- home/HomeReferenceSections.tsx + styles/lovea-home-reference-sections.css:9section dữ liệu thật.
- home/HomeReferenceFooter.tsx + CSS homepage: Footer mới chỉpathname `/`.
- home/useHomeReferenceMotion.ts: observe các child ngoài marquee, visible default, finite WAAPI/cleanup/no scroll loop.
- styles/lovea-home-reference.css: scoped .lovea-home-reference và Header Home class; tuyệt đối không sửa `.lovea-wall-rows/row/track/group/item` hoặc engines.
- LoveaBrand.tsx/reference-header.css: chỉ tỷ lệ/net icon, preserve wordmark; regression cácroute public/account.

## Preservation gates
Hash trước/sau: LoveaCollections, useWallInteraction, ShowcaseVisual, TemplateInteriorPoster, InteriorHoverPreview/cardpreview, railsCSS. Giữ templates stablemodule array; component cùng vị trí/không keyđổi; không transform/reveal container cha; chỉ header collection text/background ngoàirow.

## Verification
Baseline before writes, compare2row directions/pause/intent/wheel/time noreset; native touch vertical andhorizontal; viewport320,375,390,430,768,1024,1280,1440,1920. FAQ/links/logo/mobile/avatar route regression, missing images/fonts/JSerrors. Build/lint; performance localmetrics/trace beforeafter only actualnumbers, không claim fieldCWV. Capture fullpage sau font/ảnh và reveal hoàn tất; link PNG local200; report13region fidelity +assets/limits. Graphify extract code-only/exportHTML cuối.

## Phases
1.audit +spec +frozenbaseline;2.hero/header/logo/footer;3.lowersections +integration;4.responsive/motion;5.browser/build/perf/review;6.docs/converge/graphify/delivery. Parallel lowersections và audit độc lập, UI verification sau source ổn định.
