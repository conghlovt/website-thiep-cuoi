"""Export inspected, non-auth QA captures for review in the local browser."""
from pathlib import Path
from PIL import Image
import html

feature = Path(__file__).resolve().parents[1]
workspace = feature.parents[1]
output = workspace / 'THIEP_CUOI_ONL/fe/web/public/screenshots/preview118'
assert output.resolve().is_relative_to(workspace)
output.mkdir(parents=True, exist_ok=True)
shots = [
 ('after/preview-1440x1000.png','desktop','Máy tính · giao diện xem trước'),
 ('after/preview-desktop-mode.png','desktop-mode','Chế độ máy tính · nền trong và ngoài cùng màu'),
 ('after/preview-768x1024.png','tablet','Tablet 768px'),
 ('after/preview-390x844.png','mobile','Điện thoại 390px'),
 ('after/preview-320x740.png','mobile-small','Điện thoại 320px'),
 ('after/preview-844x390.png','landscape','Màn hình ngang 844×390'),
 ('after/demo-desktop.png','demo-desktop','Trình diễn · thanh điều khiển trong bố cục'),
 ('after/demo-mobile.png','demo-mobile','Trình diễn trên điện thoại'),
 ('after/error-mobile-desktop-mode.png','recovery','Thử tải lại · nút giữ 44px, chữ rõ'),
 ('after/early-pause-zero.png','paused','Tạm dừng ngay từ 0% vẫn có điều khiển'),
 ('public-proof/public-CL17-1440-opened.png','public-dark','Thiệp toàn trang CL17 · nền màu tương ứng'),
 ('public-proof/public-CL162-1440-opened.png','public-warm','Thiệp toàn trang CL162 · nền ấm'),
]
cards=[]
for source,name,title in shots:
    image=Image.open(feature/'browser-checks'/source).convert('RGB')
    image.save(output/(name+'.webp'),format='WEBP',quality=91,method=6)
    cards.append(f'<article><h2>{html.escape(title)}</h2><a href="{name}.webp" target="_blank" rel="noopener"><img loading="lazy" src="{name}.webp" width="{image.width}" height="{image.height}" alt="{html.escape(title)}"></a><a class="download" href="{name}.webp" download>Tải ảnh đầy đủ</a></article>')
report=html.escape((feature/'verification.md').read_text(encoding='utf-8'))
page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Giao diện xem trước thiệp Lovea</title><style>body{margin:0;background:#f7f5f3;color:#302826;font:16px/1.6 system-ui,sans-serif}main{max-width:1280px;margin:auto;padding:28px 20px 50px}h1{font:600 30px/1.25 system-ui,sans-serif}h2{font-size:16px}a{color:#790c24;text-underline-offset:4px}a:focus-visible{outline:2px solid #790c24;outline-offset:4px}.links{display:flex;flex-wrap:wrap;gap:12px 24px}.links a,.download,summary{min-height:44px;display:inline-flex;align-items:center}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}article{min-width:0}article>a:first-of-type{display:block;border:1px solid #e8e0d9;border-radius:12px;max-height:650px;overflow:auto;background:white}img{display:block;width:100%;height:auto}aside{padding:16px;background:#fff8ef;border-radius:12px;margin:18px 0}summary{cursor:pointer;font-weight:600}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.65 system-ui,sans-serif;background:#fff;padding:18px;border-radius:12px}p{max-width:95ch}@media(max-width:700px){.grid{grid-template-columns:1fr}h1{font-size:26px}}</style>
<main><h1>Xem trước thiệp · Lovea</h1><p>Ảnh chụp thực tế ngày 06/12/2026. Bấm ảnh để mở đầy đủ; các nút trong ảnh là ảnh chụp. Bản đang chạy cục bộ, chưa xuất bản.</p><nav class="links"><a href="/editor-template/thiep-cuoi-39">Mở editor → chọn Xem trước</a><a href="/thiep-mau?templateId=cl-thiep-cuoi-39">Mở demo toàn trang</a><a href="#report">Đọc báo cáo kiểm tra</a></nav>
<aside><strong>Đã kiểm tra:</strong> 18 nhóm thao tác, 7 kiểm tra helper, 12 ca thiệp toàn trang, 4 ca feed và 4 ca bổ sung palette. Build/lint đạt; không phát sinh business API writes hoặc runtime exception trong các ca ghi nhận. Điện thoại/tablet là giả lập viewport; chưa thử Safari hoặc máy vật lý.</aside><section class="grid">'''+''.join(cards)+'''</section><details id="report"><summary>Báo cáo đầy đủ · chức năng, file và giới hạn</summary><pre>'''+report+'''</pre></details><p>Link localhost chỉ mở trên máy chạy dự án. Các dữ liệu/ảnh/animation gốc của thiệp được giữ nguyên. Màu nền lấy từ chính mẫu; không thêm ảnh cá nhân làm nền ngoài.</p></main></html>'''
(output/'index.html').write_text(page,encoding='utf-8')
print(f'Exported{len(shots)} inspected captures; total{sum(p.stat().st_size for p in output.iterdir()):,}bytes')
