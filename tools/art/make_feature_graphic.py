# 置顶大图 1024x500：Codex 画的场景（左半留空）缩放裁切，贴定稿 logo2_keyed；
# 芝士波浪带去品红底。用法：python make_feature_graphic.py <放原图的目录>
from PIL import Image, ImageFilter
import sys
D=sys.argv[1].rstrip('/\\')+'/'
logo=Image.open(D+'logo2_keyed.png').convert('RGBA')
print('logo', logo.size, logo.getbbox())
logo=logo.crop(logo.getbbox())
sc=Image.open(D+'feature_v2.png').convert('RGBA')
W,H=1024,500
k=W/sc.width
s=sc.resize((W,round(sc.height*k)),Image.LANCZOS)
top=(s.height-H)//2
s=s.crop((0,top,W,top+H))
# logo in the clear left half: at most 440 wide and 330 high
lk=min(440/logo.width,330/logo.height)
L=logo.resize((round(logo.width*lk),round(logo.height*lk)),Image.LANCZOS)
x=int(250-L.width/2); y=int(205-L.height/2)
# soft shadow so the plate reads on the sky
sh=Image.new('RGBA',L.size,(0,40,40,0)); sh.putalpha(L.split()[3].point(lambda a:int(a*0.35)))
sh=sh.filter(ImageFilter.GaussianBlur(8))
s.alpha_composite(sh,(x+4,y+8)); s.alpha_composite(L,(x,y))
print('logo at',x,y,L.size)
s.convert('RGB').save(D+'feature_graphic_1024x500.png')
# cheese band: key magenta, soften the fringe
b=Image.open(D+'promo_cheese_band.png').convert('RGBA')
px=b.load()
for yy in range(b.height):
    for xx in range(b.width):
        r,g,bb,a=px[xx,yy]
        m=min(r,bb)-g   # magenta-ness
        if m>120: px[xx,yy]=(0,0,0,0)
        elif m>30:
            al=int(255*(120-m)/90)
            # pull the pink out of the fringe colour
            px[xx,yy]=(min(255,r),max(g,min(r,bb)-30),min(bb,g+40),al)
bx=b.getbbox(); print('band bbox',bx)
b.save(D+'promo_cheese_band_keyed.png')
chk=Image.new('RGBA',b.size,(18,201,167,255)); chk.alpha_composite(b); chk.convert('RGB').resize((1086,362)).save(D+'band_check.jpg',quality=88)
