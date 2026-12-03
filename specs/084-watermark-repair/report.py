import json,pathlib,shutil,html,hashlib
from PIL import Image,ImageDraw,ImageFont
b=pathlib.Path('specs/084-watermark-repair');old=pathlib.Path('specs/083-full-watermark-audit');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');out=pub/'reports/watermark-repair';out.mkdir(parents=True,exist_ok=True)
for name in ['before','after','renders']:(out/name).mkdir(exist_ok=True)
load=lambda p:json.loads(p.read_text(encoding='utf8'))
findings=load(old/'findings.json');installed=load(b/'installed.json');renders=load(b/'asset-renders.json');qa=load(b/'browser-checks.json');inventory=load(b/'inventory.json');previous={r['slug']:r for r in load(old/'inventory.json')};replacements=load(b/'replacements.json');ocr={r['digest']:r for r in map(json.loads,(b/'ocr-after.jsonl').read_text(encoding='utf8').splitlines())};after=load(b/'after-assets.json')
assert len(inventory)==157 and not any(r.get('error') for r in inventory)
assert all(r['sourceHash']==previous[r['slug']]['sourceHash'] for r in inventory)
assert not [(r['code'],i['url']) for r in inventory for i in r['images'] if i['url'].replace('http://127.0.0.1:5173','') in replacements]
assert all(r['digest'] in ocr and not ocr[r['digest']].get('hits') and not ocr[r['digest']].get('error') for r in after)
assert len(qa)==24 and all(not r['wrapperBrand'] and r.get('opened',True) for r in qa)
font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',20);small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',16)
sheet=Image.new('RGB',(1440,7*310),'#f4f0e9');draw=ImageDraw.Draw(sheet);cards=[]
for index,a in enumerate(findings):
 ident=a['id'];codes=', '.join(sorted(set(p['code'] for p in a['placements'])));shutil.copy2(old/a['image'],out/'before'/f'{ident}.jpg');shutil.copy2(b/'after'/f'{ident}.png',out/'after'/f'{ident}.png')
 x=(index%4)*360;y=(index//4)*310;draw.text((x+8,y+5),f'{codes} · {ident}',fill='#302c27',font=font)
 for j,p in enumerate([old/a['image'],b/'after'/f'{ident}.png']):
  im=Image.open(p).convert('RGB');im.thumbnail((170,235));sheet.paste(im,(x+j*180+(180-im.width)//2,y+55+(235-im.height)//2));draw.text((x+j*180+8,y+32),'Trước' if j==0 else 'Sau',fill='#302c27',font=small)
 examples=[(r,n) for r in qa for n in r['nodes'] if n['asset']==ident];links=[]
 for r,n in examples:
  shutil.copy2(b/'verified'/n['file'],out/'renders'/n['file']);links.append(f'<a href="renders/{n["file"]}">{r["width"]}px · {html.escape(n["node"])}</a>')
 cards.append(f'<article><h2>{codes} · ảnh {ident}</h2><div class="pair"><figure><a href="before/{ident}.jpg"><img loading="lazy" src="before/{ident}.jpg" alt="Ảnh trước sửa"></a><figcaption>Trước</figcaption></figure><figure><a href="after/{ident}.png"><img loading="lazy" src="after/{ident}.png" alt="Ảnh đã xử lý watermark"></a><figcaption>Sau</figcaption></figure></div><details><summary>Bản render thực tế</summary><nav>{" ".join(links)}</nav></details></article>')
sheet.save(out/'before-after.jpg',quality=94);shutil.copy2(out/'before-after.jpg',b/'before-after.jpg')
codes=sorted(set(r['slug'] for r in qa),key=lambda s:int(s.rsplit('-',1)[1]));rows=[]
for slug in codes:
 code='CL'+slug.rsplit('-',1)[1].zfill(2);checks=[r for r in qa if r['slug']==slug];nodes=sum(len(r['nodes']) for r in checks);note='Ảnh dùng chung với CL153; xử lý vệt chữ còn sót.' if slug=='thiep-cuoi-88' else 'Đã sửa watermark/vệt chữ trong ảnh.'
 rows.append(f'<tr><td>{code}</td><td>{note} Kiểm tra {nodes} vị trí ở 390/1440px.</td><td><a href="/template/{slug}/preview">Mở preview</a></td><td>Giữ nguyên</td></tr>')
summary={'templates':157,'sourceJsonUnchanged':True,'changedUniqueViews':25,'renderedVariants':len(renders),'reviewedTemplateCodes':[s.rsplit('-',1)[1] for s in codes],'viewportChecks':len(qa),'nodeChecks':sum(len(r['nodes']) for r in qa),'lightboxChecks':sum(bool(n.get('lightbox')) for r in qa for n in r['nodes']),'ocrHits':0,'oldBadActiveUrls':0,'iframeBrandText':sum(len(r['texts']) for r in inventory),'wrapperBrandText':sum(r['wrapperBrand'] for r in qa),'remote404':3,'publication':'local only; not pushed or published'}
(b/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8');(out/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8')
report='''# Sửa watermark/logo CineLove

Ngày: 02/12/2026. Trạng thái: cục bộ, chưa đẩy code/chưa xuất bản.

Đã xử lý 25 nhóm ảnh/vùng cắt được đánh dấu trong lần rà trước, xuất 28 biến thể theo đúng vùng cắt. Ánh xạ 29 đường dẫn cũ về ảnh đã xử lý. 11 mẫu có ảnh bị đánh dấu được sửa; CL88 dùng chung ảnh với CL153 cũng nhận bản sửa vệt chữ (tổng 12 mẫu được kiểm tra kỹ).

Đã bỏ chữ/logo CineLove trong khung preview và footer. Chuẩn hóa URL ảnh ở dữ liệu runtime, ảnh bìa phụ và các đường dẫn tương đối; giữ nguyên JSON gốc, tên, ngày lễ và toàn bộ nodes của 157 mẫu.

Xác minh: mở lại 157/157 preview không lỗi; không còn đường dẫn ảnh lỗi đã xác nhận đang hoạt động. Render 28 biến thể ảnh trong trình duyệt và OCR thẳng/xoay; không phát hiện chữ CineLove. Xem trực quan ảnh trước/sau và 24 viewport (390/1440px), 60 vị trí ảnh. Các bìa có nút trong nhóm kiểm tra mở bằng chuột ở mobile và Enter ở desktop; 2 lượt mở ảnh lớn của gallery CL53 dùng ảnh sạch. Những khung carousel được kiểm tra toàn bộ URL ảnh hiện có. Không thay đổi hiệu ứng mở.

Build và lint đạt; lint còn cảnh báo sẵn có ngoài các file sửa. Kiểm thử 2.615+ ánh xạ ảnh, hash ảnh gốc và 2.486 tài nguyên phục hồi; kiểm thử 157 dữ liệu nguồn/nodes và 51 media alias runtime đạt. Graphify đã cập nhật và xuất HTML.

Giới hạn: 3 ảnh nguồn CL13/CL17 trả 404 từ lượt rà trước, chưa có dữ liệu để đối chiếu. Chưa quét mọi frame video/GIF, mọi thiệp khách hàng đã lưu hoặc bản đang triển khai trên hosting. OCR có thể bỏ sót logo thuần hình/chữ quá mờ; không tuyên bố mọi file lưu trữ cũ đều sạch. Báo cáo trước/sau cố ý giữ ảnh có watermark làm chứng cứ.

Ảnh AI được tạo bằng built-in image_gen; chỉ ghép vào vùng chữ trên nền ảnh gốc, các phần ngoài vùng vá được giữ nguyên. Prompt và đường dẫn nằm trong generated.json, generated-extra.json, generated-skirt.json; vùng vá và phương pháp nằm trong patches.json. Tài nguyên sản phẩm: frontend/public/images/covers/cleaned/batch084/. Ảnh trung gian không được dùng đã chuyển sang support-assets trong hồ sơ này.

Preview và báo cáo tại 127.0.0.1:5173 chỉ mở được trên máy chạy dự án khi Vite hoạt động.
'''
(b/'report.md').write_text(report,encoding='utf8');(out/'report.txt').write_text(report,encoding='utf8')
page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kết quả sửa watermark CineLove</title><style>body{margin:0;background:#faf8f4;color:#302c27;font:16px/1.6 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:24px}h1{font-size:32px;line-height:1.2}h2{font-size:20px}a{color:#8b223a;text-underline-offset:3px}a:focus-visible,summary:focus-visible{outline:3px solid #8b223a;outline-offset:3px}nav{display:flex;gap:16px;flex-wrap:wrap;margin:16px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px}article{background:#eee8de;padding:16px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0}img{width:100%;height:300px;object-fit:contain;background:white}table{width:100%;border-collapse:collapse}th,td{padding:12px;border:1px solid #d3c7ba;text-align:left;vertical-align:top}.table{overflow:auto}details nav a{overflow-wrap:anywhere}</style><main><h1>Đã sửa các watermark CineLove được xác nhận</h1><p>25 nhóm ảnh/vùng cắt · 28 biến thể render · 12 mẫu đã xem kỹ trên mobile và desktop. Mở lại 157/157 preview; dữ liệu thiệp gốc giữ nguyên.</p><nav><a href="before-after.jpg">Ảnh tổng hợp trước/sau</a><a href="report.txt">Báo cáo đầy đủ và giới hạn</a><a href="summary.json">Số liệu kiểm tra</a><a href="#templates">Link preview</a></nav><p>Đã bỏ thương hiệu trong khung preview; ảnh thư viện và ảnh phóng lớn dùng đường dẫn đã sửa. Không còn đường dẫn lỗi đã xác nhận trong lượt kiểm tra cuối.</p><p><strong>Giới hạn:</strong> 3 ảnh nguồn CL13/CL17 trả 404; chưa kiểm tra mọi frame video/GIF hoặc mọi thiệp khách hàng đã lưu. Ảnh trước sửa bên dưới được giữ làm chứng cứ.</p><p><strong>Cục bộ, chưa xuất bản:</strong> link 127.0.0.1:5173 chỉ dùng trên máy chạy dự án.</p><h2 id="templates">Các mẫu được sửa và kiểm tra</h2><div class="table"><table><thead><tr><th>Mẫu</th><th>Kết quả</th><th>Preview</th><th>Dữ liệu</th></tr></thead><tbody>'''+''.join(rows)+'''</tbody></table></div><h2>Đối chiếu ảnh trước/sau</h2><div class="grid">'''+''.join(cards)+'''</div></main></html>'''
(out/'index.html').write_text(page,encoding='utf8');print(json.dumps(summary,ensure_ascii=False))
