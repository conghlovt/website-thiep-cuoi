import html,re,shutil
from pathlib import Path
source=Path('specs/082-remaining-wedding-covers')
target=Path('THIEP_CUOI_ONL/frontend/public/reports/illustrated-nineteen')
target.mkdir(parents=True,exist_ok=True)
for name in ['covers-overview.jpg','long-names-overview.jpg','opening-frames.jpg','gallery-CL47.jpg','gallery-CL126.jpg']:
    shutil.copy2(source/name,target/name)
shutil.copy2(source/'report.md',target/'report.txt')
def inline(text):
    text=html.escape(text)
    text=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<a href="\2">\1</a>',text)
    text=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',text)
    return re.sub(r'`([^`]+)`',r'<code>\1</code>',text)
blocks=[];table=False
for line in (source/'report.md').read_text(encoding='utf-8').splitlines():
    if line.startswith('|'):
        if not table:blocks.append('<div class="table"><table>');table=True
        if re.fullmatch(r'[|\s:-]+',line):continue
        blocks.append('<tr>'+''.join('<td>'+inline(cell.strip())+'</td>' for cell in line.strip('|').split('|'))+'</tr>');continue
    if table:blocks.append('</table></div>');table=False
    if line.startswith('# '):blocks.append('<h1>'+inline(line[2:])+'</h1>')
    elif line.startswith('## '):blocks.append('<h2>'+inline(line[3:])+'</h2>')
    elif line:blocks.append('<p>'+inline(line)+'</p>')
if table:blocks.append('</table></div>')
page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mười chín bìa thiệp cưới — Báo cáo</title><style>body{margin:0;background:#faf8f4;color:#322c28;font:16px/1.65 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:24px}h1{font-size:28px;line-height:1.3}h2{font-size:22px;margin-top:36px}a{color:#952839;text-underline-offset:3px}a:focus-visible{outline:2px solid #952839;outline-offset:4px}nav{display:flex;gap:16px;flex-wrap:wrap;margin:24px 0}td{border:1px solid #d8cfc4;padding:10px;min-width:110px;vertical-align:top}tr:first-child{font-weight:700}table{border-collapse:collapse}.table{overflow:auto}code{overflow-wrap:anywhere}img{display:block;width:100%;height:auto}</style><main><nav><a href="covers-overview.jpg">Xem 19 bìa</a><a href="long-names-overview.jpg">Tên khách dài</a><a href="opening-frames.jpg">Hiệu ứng mở</a><a href="report.txt">Bản văn bản</a></nav>'''+''.join(blocks)+'</main></html>'
(target/'index.html').write_text(page,encoding='utf-8')
print(target/'index.html')
