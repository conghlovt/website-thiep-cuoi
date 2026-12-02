import pathlib,json,shutil,html
from PIL import Image,ImageDraw
out=pathlib.Path('specs/071-watermark-cleanup');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public/images/covers/batches/071-watermark-cleanup');pub.mkdir(parents=True,exist_ok=True)
rows=json.loads((out/'installed.json').read_text());qa=json.loads((out/'render-verification.json').read_text()) if (out/'render-verification.json').exists() else [];inv=json.loads(pathlib.Path('specs/070-covered-watermark-audit/body-inventory.json').read_text());slugs={r['code']:r['slug'] for r in inv};codes=sorted({c for r in rows for c in r['codes']})
cards=[]
for r in rows:
 old=pathlib.Path(f"specs/070-covered-watermark-audit/assets/{r['id']:03}.jpg");shutil.copyfile(old,pub/f"before-{r['id']}.jpg")
 cards.append(f"<article><h2>Ảnh {r['id']} · {', '.join(r['codes'])}</h2><div class='pair'><figure><img loading='lazy' src='before-{r['id']}.jpg'><figcaption>Trước</figcaption></figure><figure><img loading='lazy' src='{r['full']}'><figcaption>Sau chỉnh sửa</figcaption></figure></div></article>")
links=' '.join(f"<a href='/template/{slugs[c]}/preview?v=071'>{c}</a>" for c in codes)
passed=sum(not r['oldReferences'] and all(x['loaded'] for x in r['loaded']) for r in qa)
text=f'''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đối chiếu ảnh đã chỉnh sửa</title><style>body{{font:16px/1.6 system-ui;margin:auto;padding:24px;max-width:1200px;background:#f6f2ec;color:#24201c}}h1{{font-size:32px}}a{{display:inline-block;margin:4px 12px 4px 0;color:#65432c}}article{{border-top:1px solid #ccc;padding:20px 0}}h2{{font-size:18px}}.pair{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}figure{{margin:0}}img{{width:100%;height:520px;object-fit:contain;background:#e7e2da}}figcaption{{text-align:center}}@media(max-width:600px){{body{{padding:16px}}img{{height:300px}}}}</style><h1>Đối chiếu ảnh đã chỉnh sửa</h1><p>{len(rows)} tài nguyên ảnh tại {len(codes)} mẫu đã được thay bằng bản xử lý Cinelove và vệt sót. Giữ các dòng ghi tên studio gốc.</p><p>Kiểm tra render: {passed}/{len(qa)} lượt đạt ở chiều rộng 390 và 1440 px. Có ảnh chụp trong báo cáo dự án. Thay đổi đang ở môi trường cục bộ, chưa xuất bản.</p><p>Ảnh được phục hồi bằng AI nên một số chi tiết nhỏ có thể được tái tạo; không phải bản sao trùng từng điểm ảnh. Không thay nội dung, dữ liệu ngày tên hoặc hiệu ứng mở.</p><nav>{links}</nav>{''.join(cards)}</html>'''
text=text.replace('<nav>', '<p>Build production: đạt (có cảnh báo dung lượng bundle). Graphify đã cập nhật và xuất HTML. 41 ảnh xử lý riêng được đồng bộ thành 43 tài nguyên, 65 đường dẫn ảnh/crop và 7 ảnh đại diện.</p><p><a href="cover-check.jpg">Ảnh tổng hợp bìa</a></p><nav>')
table='<table><thead><tr><th>Mẫu</th><th>Tài nguyên đã xử lý</th><th>Render mobile/desktop</th></tr></thead><tbody>'+''.join('<tr><td><a href="/template/'+slugs[c]+'/preview?v=071">'+c+'</a></td><td>'+str(sum(c in r['codes'] for r in rows))+'</td><td>'+str(sum(r['code']==c and not r['oldReferences'] and all(i['loaded'] for i in r['loaded']) for r in qa))+'/2</td></tr>' for c in codes)+'</tbody></table>'
text=text.replace('<nav>', '<p><a href="render-verification.json">Dữ liệu kiểm tra</a> · <a href="build.log">Nhật ký build</a></p>'+table+'<nav>')
(pub/'index.html').write_text(text,encoding='utf-8')
for name in ['render-verification.json','profile-validation.json','build.log']:
 shutil.copyfile(out/name,pub/name)
for pattern in ['check-*.jpg','body-check-*.jpg','cover-check.jpg']:
 for f in out.glob(pattern):shutil.copyfile(f,pub/f.name)
for f in (out/'screenshots').glob('*.jpg'):
 shutil.copyfile(f,pub/f.name)
report=f"# Chỉnh sửa ảnh watermark\n\nĐã cài {len(rows)} tài nguyên thuộc {len(codes)} mẫu: {', '.join(codes)}.\n\nKiểm tra render {passed}/{len(qa)} lượt đạt. Xem render-verification.json và screenshots/.\n\nGiữ nguyên hình học SVG crop, nội dung mẫu, ngày tên và hiệu ứng mở. Chỉ thay tài nguyên ảnh, ánh xạ và ảnh đại diện có liên quan. Giữ tên studio gốc.\n\nAI có thể tái tạo chi tiết nhỏ ngoài vùng chữ; không cam kết trùng từng pixel. Phạm vi là 43 ảnh đã đánh dấu trong audit 070, không phải kết luận mọi pixel của toàn bộ kho đều sạch.\n\nTrạng thái: cục bộ, chưa xuất bản.\n"
report+='\nBuild production: đạt; cảnh báo bundle >500 kB. Graphify extract/export: hoàn tất; có cảnh báo encoding .gitignore có sẵn.\n\n41 ảnh xử lý riêng, 43 tài nguyên (2 ảnh trùng dùng chung), 65 đường dẫn, 7 ảnh đại diện.\n';(out/'report.md').write_text(report,encoding='utf-8');print(len(rows),len(codes),passed,len(qa))
