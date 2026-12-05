# Catalog l?m chu?n cho to?n b? trang public ?095

?? thu g?n menu/b? l?c catalog tr??c, sau ?? ??ng b? navigation, control v? tr?ng th?i ch?n ? c?c trang c?ng khai. Preview [M?u thi?p](http://localhost:5183/mau-thiep), [H??ng d?n](http://localhost:5183/huong-dan), [Thi?p c?a t?i](http://localhost:5183/pages). ?? ki?m tra HTTP200. Ch?y c?c b?, ch?a xu?t b?n; localhost ch? d?ng tr?n m?y ch?y d? ?n.

## Thay ??i th?c t?

| Th?nh ph?n | Tr??c | Sau |
|---|---|---|
| Sidebar desktop |224px |200px |
| Sidebar laptop |210px |192px |
| Ch?/m?c desktop |13px/44px |12px/36px |
| Mobile/tablet/touch |44px |Gi?44px, ch?13px, select16px |
| Menu ?i?n tho?i |280px/14px |240px/13px; v?ng ch?m44px |
| Ch? navigation/action |14px |13px |
| Logo desktop/nh? |34/30px |30/28px |
| Tr?ng th?i ch?n t?i li?u |N?u c?/x?m ?en |Burgundy #790c24, Ivory, c?ng primitive v?i h? catalog |

Sidebar v?n8 phong c?ch, m?u/hi?u ?ng, sort/count v? URL th?c. Ch? m?t b? ?i?u khi?n native details tr?n mobile. Shared primitive `lovea-document-chip` d?ng aria-pressed; H??ng d?n, Ph?p l? v? Thi?p c?a t?i b? c?c m?u n?u/x?m c?n s?t. Card, b?i vi?t, gi?, n?i dung v? form kh?ng ??i. Semantic m?u c?nh b?o/x?a/xu?t b?n gi? ? ngh?a ri?ng. Menu d?ng c?ng h? ch?/k?ch th??c; kh?ng s?a backend/admin/editor/thi?p g?c. Marquee kh?ng b? thay ??i trong ??t n?y.

## File

- `frontend/src/styles/lovea-catalog-compact.css`: thu sidebar v? spacing.
- `frontend/src/styles/lovea-public-system.css`: chu?n navigation/menu/control chung t? catalog.
- `frontend/src/pages/GuidePage.tsx`, `LegalPage.tsx`, `MyPagesPage.tsx`: b? m?u c?; tr?ng th?i ch?n semantic v? c?ng component style; b? vi?n b?c th?a nh?m tr?ng th?i.
- `frontend/DESIGN.md`, `frontend/.impeccable/design.json`: c?p nh?t k?ch th??c/ch? ??ng m? ?? tri?n khai; Graphify c?p nh?t.

## Ki?m tra

70 m?c Chrome ??t:11 route public ? desktop1440/mobile390; catalog th?m1728/1280/820/360. Ki?m tra kh?ng tr?n trang, m?u primitive chung, tr?ng th?i ch?n Burgundy, ??i l?a ch?n th?c, touch44px, sidebar200/192px, filter/reset157 m?u, popup240px/13px, Escape tr? focus v? kh?ng c? ngo?i l? JavaScript. Sau ?i?u ch?nh cu?i vi?n nh?m tr?ng th?i, recapture mobile x?c nh?n kh?ng tr?n v? m?u ???c ch?n v?n ??ng.

11 route: `/`, `/mau-thiep`, `/mau-thiep/cinelove`, `/ve-lovea`, `/bang-gia`, `/ho-tro`, `/dang-nhap`, `/dang-ky`, `/huong-dan`, `/phap-ly`, `/pages`.

Build/TypeScript v? lint ??t; lint c?n warning c? ngo?i ph?m vi. Detector scoped0finding, kh?ng xem ??y l? ch?ng nh?n to?n giao di?n. Workspace gate c?n l?i c? s?n: catalog frontend/backend kh?c nhau v? thi?u ???ng d?n archive/investigation; gi? ngo?i ph?m vi.

[B?70 ki?m tra](verification.json) ? [Sidebar m?i](evidence/after-catalog.png) ? [Menu mobile](evidence/menu-phone.png) ? [H??ng d?n ??ng b?](evidence/huong-dan-1440.png) ? [Thi?p c?a t?i mobile](evidence/pages-390.png).

Gi?i h?n: c?c ki?m tra m?i d?ng Chrome headless/emulation; kh?ng tuy?n b? ?? ki?m tra thi?t b? iOS/Android th?t hay to?n b? browser trong ??t095. Kh?ng ph?t sinh ??ng k?, s?a ho?c xu?t b?n thi?p th?t. S?70 l? ki?m tra ? l??t ch?y ghi trong JSON, kh?ng ph?i70 m?u hay ch?ng nh?n WCAG.
