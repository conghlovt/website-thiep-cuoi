import pathlib
from PIL import Image,ImageDraw,ImageFont
root=pathlib.Path(__file__).resolve().parents[2];base=root/'specs/085-lovea-introduction';pub=root/'THIEP_CUOI_ONL/frontend/public'
font=lambda n:ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',n)
board=Image.new('RGB',(1440,1100),'#FBF7F3');d=ImageDraw.Draw(board)
d.text((40,24),'Lovea · Đề xuất màu và tài nguyên hiện có',font=font(34),fill='#7A1027')
d.text((40,76),'Tài liệu phân tích — chưa triển khai trang mới. Bìa giữ nguyên dữ liệu mẫu.',font=font(20),fill='#705C60')
colors=[('Wine','#7A1027'),('Ivory','#FBF7F3'),('Blush','#F3E8E4'),('Ink','#2B1C1F'),('Muted wine','#705C60')]
for i,(label,color) in enumerate(colors):
 x=40+i*280;d.rectangle((x,125,x+250,175),fill=color,outline='#DBC9C7');d.text((x,185),label+' '+color,font=font(18),fill='#2B1C1F')
for i,code in enumerate(['CL122','CL66','CL74','CL149']):
 x=35+i*355;image=Image.open(pub/f'images/covers/v5/{code}/preview.jpg').convert('RGB');image.thumbnail((325,650));board.paste(image,(x+(325-image.width)//2,260+(650-image.height)//2));d.text((x+8,930),code,font=font(25),fill='#7A1027');d.text((x+8,970),'Ảnh bìa + preview thật',font=font(19),fill='#2B1C1F')
d.text((40,1045),'Video đề xuất: V01 mở CL122 (10–12s) · V02 editor thật (24–30s) · Chưa có tệp video mới.',font=font(21),fill='#705C60')
board.save(base/'media-board.jpg',quality=95)
