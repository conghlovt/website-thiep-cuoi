from pathlib import Path
import urllib.request,re,io,json,unicodedata,hashlib
from fontTools.ttLib import TTFont
from fontTools import subset
out=Path('specs/074-quartet-font-repair');root=Path('THIEP_CUOI_ONL/frontend')
(out/'renderer-before.txt').write_bytes((root/'src/features/invitation/weddingCoverV5.ts').read_bytes())
css=urllib.request.urlopen('https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,400;1,400&display=swap').read().decode()
font_info=[]
for block in css.split('@font-face')[1:]:
 style=re.search('font-style: (\\w+)',block)[1];url=re.search(r'url\(([^)]+)',block)[1];f=TTFont(io.BytesIO(urllib.request.urlopen(url).read()))
 text='Hà Nhi Mạnh Đạt Hồng Đăng Thu Nhi Tuấn Trần Nhật Hạ Trang Tuấn Hải Ly Thiệp mời cưới Mở thiệp 0123456789/&'
 assert all(ord(c) in f.getBestCmap() for c in unicodedata.normalize('NFC',text) if not c.isspace())
 options=subset.Options();options.name_IDs=['*'];s=subset.Subsetter(options=options);s.populate(unicodes=list(range(0x20,0x180))+list(range(0x1E00,0x1F00))+[0x1A0,0x1A1,0x1AF,0x1B0]+list(range(0x300,0x370)));s.subset(f)
 name='quartet-serif-v2-'+style+'.ttf';target=root/'public/fonts/covers'/name;f.save(target);font_info.append({'style':style,'file':name,'bytes':target.stat().st_size,'allVietnameseNamesSupported':True})
(root/'public/fonts/covers/QuartetSerif-OFL.txt').write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/google/fonts/main/ofl/notoserif/OFL.txt').read())
(out/'font-assets.json').write_text(json.dumps(font_info,indent=2))
p=root/'src/features/invitation/weddingCoverV5.ts';code=p.read_text(encoding='utf8');needle="    [data-v5-cover][data-v5-composition^='quartet-'] .v5-open{"
idx=code.index(needle);code=code[:idx]+'''    @font-face{font-family:'Quartet Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/covers/quartet-serif-v2-normal.ttf') format('truetype')}
    @font-face{font-family:'Quartet Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/covers/quartet-serif-v2-italic.ttf') format('truetype')}
    [data-v5-cover][data-v5-composition^='quartet-'] .v5-copy{font-family:'Quartet Serif',Georgia,serif!important;font-synthesis:none;line-height:1.2}
    [data-v5-cover][data-v5-composition^='quartet-'] [data-copy-key='date']{line-height:1.1}
''' +code[idx:]
p.write_text(code,encoding='utf8')
for n in ['capture-thumbnails.cjs','verify.cjs','verify-catalog.cjs']:
 code=Path('specs/073-quartet-cover-redesign',n).read_text(encoding='utf8').replace('073-quartet-cover-redesign','074-quartet-font-repair');(out/n).write_text(code,encoding='utf8')
print(font_info)
