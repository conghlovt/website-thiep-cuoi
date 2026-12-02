import pathlib
p=pathlib.Path('specs/071-watermark-cleanup/report.py');s=p.read_text(encoding='utf-8-sig');s=s.replace("for f in out.glob('check-*.jpg'):shutil.copyfile(f,pub/f.name)","for pattern in ['check-*.jpg','body-check-*.jpg','cover-check.jpg']:\n for f in out.glob(pattern):shutil.copyfile(f,pub/f.name)\nfor f in (out/'screenshots').glob('*.jpg'):\n shutil.copyfile(f,pub/f.name)")
s=s.replace("(pub/'index.html').write_text(text,encoding='utf-8')", "text=text.replace('<nav>', '<p>Build production: đạt (có cảnh báo dung lượng bundle). Graphify đã cập nhật và xuất HTML. 41 ảnh xử lý riêng được đồng bộ thành 43 tài nguyên, 65 đường dẫn ảnh/crop và 7 ảnh đại diện.</p><p><a href=\"cover-check.jpg\">Ảnh tổng hợp bìa</a></p><nav>')\n(pub/'index.html').write_text(text,encoding='utf-8')")
s=s.replace("(out/'report.md').write_text(report,encoding='utf-8');", "report+='\\nBuild production: đạt; cảnh báo bundle >500 kB. Graphify extract/export: hoàn tất; có cảnh báo encoding .gitignore có sẵn.\\n\\n41 ảnh xử lý riêng, 43 tài nguyên (2 ảnh trùng dùng chung), 65 đường dẫn, 7 ảnh đại diện.\\n';(out/'report.md').write_text(report,encoding='utf-8');")
p.write_text(s,encoding='utf-8')

