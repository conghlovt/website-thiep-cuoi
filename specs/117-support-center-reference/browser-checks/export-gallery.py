"""Export public, non-auth support screenshots; leave raw QA evidence untouched."""
from pathlib import Path
from PIL import Image
import html

workspace = Path(__file__).resolve().parents[3]
source = Path(__file__).resolve().parent / 'after'
destination = workspace / 'THIEP_CUOI_ONL/fe/web/public/screenshots/support117'
assert destination.resolve().is_relative_to(workspace)
destination.mkdir(parents=True, exist_ok=True)
shots = [('support-1024', 'Desktop 1024 · toàn trang'), ('support-1440', 'Desktop 1440 · toàn trang'), ('support-1920', 'Desktop 1920 · toàn trang'), ('support-768', 'Tablet 768 · toàn trang'), ('support-390', 'Điện thoại 390 · toàn trang'), ('support-360', 'Điện thoại 360 · toàn trang')] + [(f'support-process-{i}', f'Quy trình · bước {i}') for i in range(1, 5)]
cards = []
for name, title in shots:
    image = Image.open(source / f'{name}.png').convert('RGB')
    image.save(destination / f'{name}.webp', format='WEBP', quality=91, method=6)
    cards.append(f'<article><h2>{html.escape(title)}</h2><a href="{name}.webp" target="_blank" rel="noopener"><img loading="lazy" width="{image.width}" height="{image.height}" src="{name}.webp" alt="{html.escape(title)}"></a><a class="download" href="{name}.webp" download>Tải ảnh đầy đủ</a></article>')
page = '''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ảnh kiểm tra trang hỗ trợ Lovea</title>
<style>body{margin:0;background:#fdf6ed;color:#382923;font:16px/1.6 system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:28px 20px 50px}h1{font:400 36px/1.15 Georgia,serif;color:#790b22}h2{font-size:17px}a{color:#80051f;text-underline-offset:4px}a:focus-visible{outline:2px solid #80051f;outline-offset:4px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px}article{min-width:0}article>a:first-of-type{display:block;max-height:560px;overflow:auto;border:1px solid #ddc8b9;border-radius:12px;background:white}img{display:block;width:100%;height:auto}.download{display:inline-flex;min-height:44px;align-items:center}p{max-width:90ch}aside{border-block:1px solid #ddc8b9;padding:10px 0;margin:20px 0}button{font:inherit}footer{margin-top:32px}@media(max-width:700px){.grid{grid-template-columns:1fr}h1{font-size:30px}}</style>
<main><h1>Ảnh kiểm tra trang hỗ trợ Lovea</h1><p><a href="/ho-tro">Mở trang hỗ trợ đang chạy →</a></p><p>Ảnh chụp thực tế ngày 06/12/2026. Bấm vào ảnh để mở kích thước đầy đủ hoặc tải về. Khung ảnh cuộn riêng để xem hết trang; ảnh gốc QA vẫn được lưu trong specs117.</p>
<aside><strong>Trạng thái: cục bộ, chưa xuất bản.</strong><p>Giao diện đã có tìm kiếm, lọc chủ đề, bốn bước thủ công, bài hướng dẫn và FAQ. Bản1024 cao1734px so với mốc tham chiếu1536px; vẫn khác198px. Hai lỗi nhịp dọc/caption đã được reviewer chấm resolved. Không có raster gốc để tính pixel-diff. Ảnh minh họa sản phẩm giữ nội dung thiệp gốc.</p></aside>
<div class="grid">''' + ''.join(cards) + '''</div><footer>Đây là bộ ảnh kiểm tra; các nút bên trong ảnh không phải điều khiển trực tiếp. Vào trang hỗ trợ để tương tác.</footer></main></html>'''
(destination / 'index.html').write_text(page, encoding='utf-8')
print(f'Exported {len(shots)} non-auth screenshots to {destination}; total {sum(p.stat().st_size for p in destination.iterdir()):,} bytes')
