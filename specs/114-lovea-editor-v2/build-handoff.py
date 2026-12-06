"""Build a sanitized, local review bundle from actual Editor V2 evidence."""
import html
import json
import re
import shutil
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

SPEC = Path(__file__).resolve().parent
WORKSPACE = SPEC.parents[1]
CHECKS = SPEC / 'browser-checks'
PUBLIC = WORKSPACE / 'THIEP_CUOI_ONL/fe/web/public/screenshots'
ASSETS = PUBLIC / 'editor-v2'
ASSETS.mkdir(parents=True, exist_ok=True)

def read(name):
    return json.loads((CHECKS / (name + '.json')).read_text(encoding='utf-8-sig'))

matrix, preview, manifests = read('catalog-six-states-photographs'), read('catalog-preview-recheck'), read('template-manifests')
assert len(matrix['templates']) == 157 and matrix['passedStates'] == 942
assert preview['passed'] == preview['total'] == 157
suites = []
for filename in sorted((WORKSPACE / 'THIEP_CUOI_ONL/be/target/surefire-reports').glob('TEST-*.xml')):
    element = ET.parse(filename).getroot()
    suites.append({key: element.attrib.get(key) for key in ['name', 'tests', 'failures', 'errors', 'skipped']})
backend = {key: sum(int(row[key]) for row in suites) for key in ['tests', 'failures', 'errors', 'skipped']}
assert backend == {'tests': 109, 'failures': 0, 'errors': 0, 'skipped': 0}, backend
(SPEC / 'backend-test-results.json').write_text(json.dumps({'summary': backend, 'suites': suites}, indent=2), encoding='utf-8')

gates = [
    ('Document/lịch/âm lịch/DST/history', 'document-invariants'),
    ('Draft/public/API/database', 'version-flow'), ('Canvas/binding/history', 'bindings-history'),
    ('Cloud restore', 'cloud-history-flow'), ('Hai tab thật', 'multitab-race-flow'),
    ('Offline/reconnect/401/quota', 'offline-queue-flow'), ('Guided/advanced', 'guided-flow'),
    ('Media owner/private/public', 'media-flow'), ('Drag/drop/QR/race', 'drop-qr-flow'),
    ('Native components', 'native-components-flow'), ('Native components — Edge', 'native-components-flow-edge'),
    ('Split dates', 'split-date-flow'), ('Motion/overflow/responsive/source forms', 'motion-forms-flow'),
    ('Guest personalization', 'guest-public-flow'), ('RSVP/wishes/moderation', 'engagement-flow'),
    ('Legacy/DTO/timeout', 'public-compatibility-flow'), ('Manual semantic binding', 'compatibility-bindings-flow'),
    ('Opening/autoscroll', 'opening-scroll-flow'), ('Audio/Base64 migration', 'audio-migration-flow'),
    ('Event details/reorder/hide/mobile', 'event-details-flow'), ('Public event policy/API', 'event-public-policy'),
    ('Ảnh bìa private trong Preview', 'cover-photo-preview'), ('Bìa published/Enter/Space/pointer', 'published-cover-photo'),
    ('Tên Việt dài/font thật', 'long-name-layout'), ('Link bàn giao và public routes', 'handoff-smoke'),
]
gate_lines = []
for label, name in gates:
    data = read(name)
    assert data['passed'] == data['total'], (name, data['passed'], data['total'])
    gate_lines.append(f'|{label}|{data["passed"]}/{data["total"]}|browser-checks/{name}.json|')

summary = '''# Kết quả kiểm thử Editor V2 —06/12/2026

Mã nguồn và API/database đang chạy **cục bộ**, chưa commit/push/deploy V2. Bảo toàn source mẫu và các thay đổi112/113 có sẵn. Kết quả là các phép kiểm tra đã thực thi, không phải cam kết mọi pixel/mọi thiết bị đều đạt.

|Nhóm|Kết quả|Bằng chứng|
|---|---|---|
|Backend/package, gồm PostgreSQL integration thật|109/109;0 failure/error/skipped;19 suites|backend-final-all.log; backend-test-results.json|
|Web build cuối|Đạt|frontend-editor-v2-final.log|
|Admin build|Đạt,8,82 giây|admin-final-build.log|
|Web lint|0 lỗi;1 warning có sẵn tại ChineseLuxuryInvitation.tsx:309|frontend-editor-v2-lint.log|
|git diff --check|Đạt|diff-check-final.log|
|Workspace integrity|5 lỗi nền giống specs111, không phát sinh nhóm lỗi mới|workspace-integrity-final.log|
|Catalog6 trạng thái|157 mẫu;942/942 phép kiểm tra cấu trúc/data/render|browser-checks/catalog-six-states-photographs.json|
|Preview kiểm tra lại sau sửa ảnh bìa|157/157, giải mã ảnh và đổi guest thật|browser-checks/catalog-preview-recheck.json|
|Manifest|157/157;9762 node;2035 unresolved/candidate|browser-checks/template-manifests.json|
|Bảo toàn database public|8/8 đối chiếu khớp;4users/157templates/84invitations/0guests/1response|database-v16-preservation.json|
'''
summary += '\n' + '\n'.join(gate_lines)
summary += '''

Các lượt chạy Chrome/Edge riêng và kiểm tra lại không cộng thành tổng tính năng.17 event UI checks đã qua cả Chrome và Edge; responsive320/375/390/430/768/1024/1440/1920,390×520 đã render và thao tác. Tablet/mobile là emulation; chưa kiểm tra Safari/iOS/Android vật lý hoặc Firefox.

Ảnh thay thế dùng một ảnh cưới nguồn thật1024×1536, upload owner qua API với thumbnail do trình duyệt tạo. Mỗi mẫu được mở nguồn/editor/thay tên và ngày/thay ảnh/Preview/publish thật vào schema QA riêng. Tất cả ảnh nguồn/Preview/public không ghi nhận imageErrors trong các phép đo. Source.nodes giữ nguyên, không đổi metadata motion/mask/clip. Ảnh sáu trạng thái chụp tại các vị trí cuộn khác nhau để thấy vùng đang sửa, không phải pixel diff cùng tọa độ.

Rà ảnh phát hiện lỗi guest update reset ảnh bìa; đã sửa và kiểm tra lại157 Preview. Tám bìa không có photoNodes là thiết kế trang trí/ảnh tĩnh độc lập: kiểm tra giữ nguyên bìa khi đổi guest, không gán ảnh album lên họa tiết. Các báo cáo lỗi lần đầu và ảnh trước sửa vẫn được giữ riêng để đối chiếu.

118 mẫu có đủ semantic cặp tên;39 mẫu cần manual binding. Thêm5 mẫu chỉ thiếu semantic ngày (C-XANH,C25,C102,C63,C128); tổng44 mẫu thiếu ít nhất một core field tự động. Đây là giới hạn compatibility được chỉ rõ trên UI/report; không gọi942 pass là mọi dòng chữ tự động đồng bộ. 26TC được ánh xạ trong11-test-cases.md; chi tiết từng mẫu trong13.

Hiệu năng dùng6 lượt trước/sau có trace thật, xem15-performance-report.md. Còn16 long tasks trong kịch bản headless dev; không tuyên bố FPS/INP production hay không có mọi memory leak.

Graphify cập nhật3120 nodes/8420 edges/146 communities, xuất graph.html; log graphify-final-handoff.log và graphify-final-handoff-export.log. Tài liệu và screenshot chỉ chứa fixture QA/public source; không đưa DB dump, JWT, OAuth secrets hoặc dữ liệu khách thật vào bundle.
'''
(SPEC / '12-test-results.md').write_text(summary, encoding='utf-8')

review = json.loads((CHECKS / 'visual-review/index.json').read_text(encoding='utf-8'))
sheet_for = {code: row['file'] for row in review['pages'] for code in row['codes']}
manifest_for = {row['templateId']: row for row in manifests['results']}
table = '''# Báo cáo riêng157 mẫu

Mỗi dòng có6 trạng thái render thật; tổng942 kiểm tra đạt và157 Preview kiểm tra lại sau sửa ảnh bìa. Source node và metadata chuyển động gốc không đổi. Rà contact sheet phục vụ đối chiếu tổng quan; không chứng nhận mọi pixel/từng frame hoặc mọi nội dung ảnh chụp đã được OCR/chỉnh sửa. Demo gốc và editor mở bìa có chủ đích nên viewport khác nhau.

Tên/ngày QA chỉ là fixture trong schema riêng. Chỉ assert các semantic binding đã xác minh. Cột cuối ghi rõ core fields chưa tự gán và số node unresolved/candidate, gồm cả thành phần trang trí không hỗ trợ. Với những mục này, dùng liên kết thủ công và xem lại toàn thiệp trước khi gửi khách; không tự suy vai hoặc đổi dữ liệu nguồn.

|Mã|Gốc|Editor|Thông tin|Ảnh|Preview|Published|Đối chiếu / semantic chưa đủ|
|---|---|---|---|---|---|---|---|
'''
field_labels = {'brideName': 'tên cô dâu', 'groomName': 'tên chú rể', 'weddingDate': 'ngày cưới'}
for row in sorted(matrix['templates'], key=lambda row: (not row['code'].startswith('C'), int(''.join(filter(str.isdigit, row['code'])) or 0))):
    labels = ', '.join(field_labels[name] for name in row['unverifiedFields']) or 'core fields đã có binding'
    unresolved = manifest_for[row['templateId']]['unresolved']
    table += f'|{row["code"]}|' + '|'.join('Đạt' if state['passed'] else 'Lỗi' for state in row['states']) + f'|{labels};{unresolved} unresolved/candidate; ảnh {sheet_for[row["code"]]}|\n'
(SPEC / '13-template-regression-report.md').write_text(table, encoding='utf-8')

remaining = '''# Giới hạn còn lại

Các chức năng chính đã triển khai và có bằng chứng cục bộ ở12. Không khẳng định nghiệm thu100% trên mọi thiết bị hoặc tự đồng bộ toàn bộ nội dung của157 mẫu.

1. Có39 mẫu chưa có đủ cặp tên semantic;5 mẫu khác thiếu ngày, tổng44 cần liên kết/sửa thủ công ít nhất một core field.2035 node unresolved/candidate còn giữ cơ chế tương thích. Văn bản/ảnh chứa nội dung khác không có binding phải được người dùng rà; không tự OCR/đổi vai hoặc viết lại source. Danh sách riêng ở07/13.
2. Tên dài có dấu đã gõ thật trênC59/C60/C122, font gốc và nội dung giữ nguyên. C60 phát cảnh báo overflow; người dùng cần chỉnh cỡ chữ/xuống dòng khi review. Không tự thay font hay ép một kích thước cho mọi mẫu. Rà contact sheet không thay kiểm tra mọi dòng chữ trong các trang thiệp dài.
3. Chưa có Safari iOS, Chrome Android vật lý, Firefox hoặc hai máy vật lý. Đã có Chrome/Edge thật, responsive emulation và hai browser session/tab độc lập. Cần kiểm tra các môi trường còn lại trước khi công bố hỗ trợ đầy đủ.
4. Benchmark headless Vite dev vẫn có16 long tasks; chưa có field INP, GPU dropped-frame/hardware FPS hoặc heap soak dài hạn. Không cam kết triệt tiêu mọi giật hay memory leak.
5. Workspace integrity còn5 lỗi nền đúng như specs111: hai nguồn catalog JSON lệch và4 đường dẫn archive/investigation đã bị xóa trước đó. Không khôi phục tệp người dùng đã loại bỏ để làm xanh check. Lint còn1 warning cũ ở ChineseLuxuryInvitation.tsx:309 ngoài phạm vi editor.
6. Legacy structured/DTO viewer được giữ, chưa tự chuyển mọi thiệp cũ sang CanvasV2. Không viết lại66 structured/14 null/4 Canvas hiện có. Base64 quá lớn gây quota sẽ dừng an toàn, giữ dữ liệu và báo lỗi; chưa có IndexedDB fallback tùy chọn.
7. Chưa commit/push/deploy V2. localhost5183/8093 chỉ dùng trên máy chạy dự án; chưa xác minh truy cập từ thiết bị khác. Không dùng fixture QA hoặc linklocalhost làm thiệp production.

Nguồn thuật toán âm lịch gốc tại Leipzig không truy cập được qua web tool; đã dùng thư viện ISC có source và kiểm tra các mốc lịch Việt Nam. Agent phụ không hoạt động do quota workspace; phần còn lại thực hiện trực tiếp. Không có yêu cầu người dùng cung cấp dữ liệu thiết yếu đang treo.
'''
(SPEC / '17-remaining-issues.md').write_text(remaining, encoding='utf-8')

# A deliberately small Markdown renderer for these authored reports; raw HTML is escaped.
def inline(value):
    value = html.escape(value)
    value = re.sub(r'`([^`]+)`', r'<code>\1</code>', value)
    value = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', value)
    def link(match):
        label, target = match.groups()
        if re.match(r'^https?://', target):
            return f'<a href="{target}" rel="noreferrer">{label}</a>'
        if re.match(r'^\d\d-[\w-]+\.md$', target):
            return f'<a href="{target[:-3]}.html">{label}</a>'
        return label + ' <small>(' + target + ')</small>'
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, value)

def markdown(source):
    out, table_open, code_open = [], False, False
    for line in source.splitlines():
        if line.startswith('```'):
            out.append('</code></pre>' if code_open else '<pre><code>');code_open = not code_open;continue
        if code_open:
            out.append(html.escape(line) + '\n');continue
        if line.startswith('|'):
            if re.match(r'^\|[\s:|\-]+\|$', line):continue
            cells = line.strip('|').split('|')
            if not table_open:out.append('<div class="table-scroll"><table><thead>');table_open = True;tag='th'
            else:tag='td'
            out.append('<tr>' + ''.join(f'<{tag}>'+inline(cell.strip())+f'</{tag}>' for cell in cells) + '</tr>')
            if tag == 'th':out.append('</thead><tbody>')
            continue
        if table_open:out.append('</tbody></table></div>');table_open=False
        if not line:continue
        heading=re.match(r'^(#{1,3}) (.*)',line)
        if heading:level=len(heading[1]);out.append(f'<h{level}>'+inline(heading[2])+f'</h{level}>')
        else:out.append('<p>'+inline(line)+'</p>')
    if table_open:out.append('</tbody></table></div>')
    return '\n'.join(out)

style='''body{margin:0;background:#fff8ef;color:#302826;font:16px/1.7 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:40px 24px 80px}h1,h2,h3{color:#790c24;line-height:1.25}h1{font-size:32px}h2{margin-top:40px}a{color:#790c24;text-underline-offset:4px}a:focus-visible{outline:2px solid #790c24;outline-offset:4px}p{max-width:80ch}code{font-size:.9em;background:#f0e5db;padding:2px 4px}.table-scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px;margin:20px 0}td,th{border:1px solid #d7c9c5;text-align:left;padding:9px;vertical-align:top}th{background:#f0e5db}.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:24px}.gallery img{width:100%;height:auto;display:block}figure{margin:0}figcaption{font-size:13px}.overview{width:100%;height:auto}nav{display:flex;flex-wrap:wrap;gap:18px;padding-bottom:20px;border-bottom:1px solid #d7c9c5}pre{white-space:pre-wrap;overflow-wrap:anywhere}@media(max-width:600px){main{padding:24px 14px}h1{font-size:27px}}'''
def page(title, content):
    return '<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(title)+'</title><style>'+style+'</style><main>'+content+'</main></html>'

docs=sorted(SPEC.glob('[01][0-9]-*.md'))
assert len(docs)==17, len(docs)
doc_links=[]
for file in docs:
    content=file.read_text(encoding='utf-8-sig')
    (ASSETS/(file.stem+'.html')).write_text(page(file.stem,'<nav><a href="../editor-v2-report.html">Báo cáo tổng hợp</a><a href="reports.zip">Tải17 tài liệu</a></nav>'+markdown(content)),encoding='utf-8')
    doc_links.append('<li><a href="editor-v2/'+file.stem+'.html">'+html.escape(content.splitlines()[0].lstrip('# '))+'</a></li>')
with zipfile.ZipFile(ASSETS/'reports.zip','w',zipfile.ZIP_DEFLATED) as bundle:
    for file in docs:bundle.write(file,file.name)

for file in (CHECKS/'visual-review').glob('six-states-*.jpg'):shutil.copyfile(file,ASSETS/file.name)
overview=Image.new('RGB',(1440,1000),'#fff8ef');draw=ImageDraw.Draw(overview);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',24)
draw.text((24,18),'Lovea Editor V2 - Desktop / Mobile / RSVP',font=font,fill='#790c24')
shots=[('after-edge/event-details-desktop.png',(20,60,960,688)),('after/event-details-mobile.png',(980,60,1190,515)),('after/event-policy-public-mobile.png',(1210,60,1420,515))]
for filename,box in shots:
    img=ImageOps.contain(Image.open(CHECKS/filename).convert('RGB'),(box[2]-box[0],box[3]-box[1]),Image.Resampling.LANCZOS);overview.paste(img,(box[0],box[1]))
draw.text((24,730),'157 templates / 942 states / 109 backend tests',font=font,fill='#790c24')
draw.text((24,775),'Local verification. Manual semantic bindings and device limits are documented.',font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',19),fill='#514348')
overview=overview.crop((0,0,1440,840));overview.save(ASSETS/'editor-overview.jpg',quality=92)
gallery=''.join('<figure><a href="editor-v2/'+row['file']+'"><img loading="lazy" src="editor-v2/'+row['file']+'" alt="Sáu trạng thái '+html.escape(', '.join(row['codes']))+'"></a><figcaption>'+html.escape(', '.join(row['codes']))+'</figcaption></figure>' for row in review['pages'])
content='''<nav><a href="/editor-template/thiep-cuoi-122">Mở trình chỉnh sửa</a><a href="#reports">17 tài liệu</a><a href="#screens">Ảnh157 mẫu</a><a href="editor-v2/reports.zip">Tải báo cáo</a></nav>
<h1>Lovea Editor V2 — kết quả cục bộ</h1>
<p>Đã triển khai trình chỉnh sửa theo bảy bước, giữ chế độ nâng cao và mẫu gốc; bổ sung lịch/sự kiện, ảnh riêng, lịch sử, RSVP và bảo vệ dữ liệu nháp/công khai.</p>
<p><strong>109/109 backend · 942/942 trạng thái render · 157/157 Preview kiểm tra lại.</strong> Đây là bằng chứng automation/render, không phải chứng nhận mọi dòng chữ và mọi frame animation.</p>
<p>39 mẫu cần liên kết tên thủ công; thêm5 mẫu thiếu liên kết ngày. Chrome/Edge đã kiểm tra, thiết bị di động mới dùng emulation. Mã chưa được đẩy GitHub hoặc xuất bản. localhost chỉ dùng trên máy đang chạy dự án.</p>
<a href="editor-v2/editor-overview.jpg"><img class="overview" src="editor-v2/editor-overview.jpg" alt="Giao diện editor desktop, sự kiện mobile và RSVP thật"></a>
<h2 id="reports">17 tài liệu bàn giao</h2><ol>'''+''.join(doc_links)+'''</ol>
<h2 id="screens">157 mẫu, sáu trạng thái mỗi mẫu</h2><p>Bấm ảnh để mở kích thước đầy đủ. Thứ tự: gốc, editor, sửa thông tin, thay ảnh, Preview, published. Đây là dữ liệu QA riêng; các ô chữ chưa có semantic vẫn giữ nguồn và được ghi rõ trong báo cáo từng mẫu.</p><div class="gallery">'''+gallery+'</div>'
(PUBLIC/'editor-v2-report.html').write_text(page('Lovea Editor V2 — báo cáo cục bộ',content),encoding='utf-8')
(SPEC/'handoff-artifacts.json').write_text(json.dumps({'reports':len(docs),'templates':157,'states':942,'previewRechecked':157,'backend':backend,'url':'http://localhost:5183/screenshots/editor-v2-report.html','status':'local only; not committed, pushed or deployed'},indent=2),encoding='utf-8')
print(json.dumps({'reports':len(docs),'sheets':len(review['pages']),'backendTests':backend['tests'],'url':'http://localhost:5183/screenshots/editor-v2-report.html'}))
