---
version: 1
slug: src-pages-homepage-tsx
primary_target: src/pages/HomePage.tsx
related_targets: [src/features/marketing/LoveaHero.tsx, src/features/marketing/home, src/styles/lovea-home-reference.css, src/styles/lovea-home-reference-sections.css]
---

# Trang chủ Lovea — bản tham chiếu106

Mode: Persuade. User pinned screenshot/prompt, use current Lovea identity and authentic productdata. No newconcept selection or image generation needed; existing clean assets satisfy poster alternative explicitly allowed inbrief.

THESIS: lời mời cưới được giới thiệu như một thước phim lãng mạn, ngay sau đó là sản phẩm thật có thể chọn/chỉnh sửa.
OWN-WORLD: burgundy sâu, ivory ấm, Lovea Display serif/italic và Inter; ảnh vòm hoa CL122; mockup editor thật; hoa/giấy/dấu sáp từ assetlocal có provenance.
STORY: hero→intro→2rowtemplates→editor→why→4steps→events→pricing→realtemplatestories→FAQ→finalCTA→footer;13regions, nofakeclaims.
FIRST VIEWPORT: header trong suốt gọn, logoheart/wordmark opticalbalanced,4navlinks vàauth/create; headlineleft40%, coupleposter right60% blend into darkwine, mobiletextabovephoto. No fakeplayer/play; realtemplatedemo CTA.
FORM: seed: none (pinned). Match supplied officialreference in scale, palette, spacing and regionorder; keep protectedmarqueeengine/DOM unchanged. Stories in reviewposition andposter in videoposition are honest content substitutions allowed bybrief/dataavailability.
FINISH: inspect realrenders9widths and13regions, hashes +behavior/perfsamplesbeforeafter; shipfidelitymatrix, assetprovenance and honestremaininglimits, updateDESIGN and Graphify.

Signature motion: existing dual-row remains sole continuous authoredmoment. Finite reveals only individual headings/images/cards outsidewall; never transform commonparents or cause conditionalremount. Reducedmotion preserves staticcontent and existingmanualrowsexperience.

## Homepage collection fix — 08/12/2026

Owner explicitly removed the R04 count/hover description, the mobile swipe/demo
guidance and the visible pause/resume motion button. Keep the heading, “Xem tất cả
mẫu”, two template rows, preview/select interactions and reduced-motion behavior.
Home loads published templates asynchronously and passes the resolved catalog to
the collection, hero links, intro count, editor preview, stories and FAQ. Pending
or failed API reads must not become a permanent zero-template snapshot or a local
catalog fallback; failures expose a retry action.
