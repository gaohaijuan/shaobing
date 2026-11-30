import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
R='assets/resources/ui/'; C='art/candidates/kit2/'
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def F(s): return ImageFont.truetype(FONT, s)
def L(p): return Image.open(p).convert('RGBA')
def ns(im, w, h, t, b, l, r):
    W,H=im.size; out=Image.new('RGBA',(w,h))
    xs=[(0,l,0,l),(l,W-r,l,w-r),(W-r,W,w-r,w)]; ys=[(0,t,0,t),(t,H-b,t,h-b),(H-b,H,h-b,h)]
    for sx0,sx1,dx0,dx1 in xs:
        for sy0,sy1,dy0,dy1 in ys:
            if sx1>sx0 and sy1>sy0 and dx1>dx0 and dy1>dy0:
                out.alpha_composite(im.crop((sx0,sy0,sx1,sy1)).resize((dx1-dx0,dy1-dy0)),(dx0,dy0))
    return out
def text(d, xy, s, size, fill, stroke=None, sw=0, anchor='mm'):
    d.text(xy, s, font=F(size), fill=fill, anchor=anchor, stroke_width=sw, stroke_fill=stroke)
BROWN=(107,62,31,255); WHITE=(255,255,255,255); MINT=(8,115,95,255)
cv=Image.new('RGBA',(1500,2140),(232,224,210,255)); d=ImageDraw.Draw(cv)
text(d,(750,40),'公共组件总览（第 1 轮）— 新画 4 件待批 + 已有部件复用 + 整页框示意',30,BROWN)
# Section A: new parts
text(d,(40,100),'A. 新画（本轮出图 kit2_parts，待批）',26,BROWN,anchor='lm')
close=L(C+'close_btn.png'); strip=L(C+'section_strip.png'); tile=L(C+'reward_tile.png'); lock=L(C+'lock_badge.png')
x=60; y=140
cv.alpha_composite(close,(x,y)); text(d,(x+72,y+175),'关闭钮 close_btn 144×147',18,BROWN)
cv.alpha_composite(strip,(260,y+20)); text(d,(560,y+20+50),'本期奖励',38,WHITE,MINT,3)
text(d,(560,y+150),'分区标题条 section_strip 600×105（九宫 左右 52）',18,BROWN)
coin=L(R+'stall/icon_coin.png').resize((96,98)); gem=L(R+'stall/icon_gem.png').resize((100,85))
tx=950
for i,(ic,cnt) in enumerate([(coin,'×500'),(gem,'×20')]):
    t=tile.copy(); t.alpha_composite(ic,((180-ic.width)//2,30+(110-ic.height)//2))
    dd=ImageDraw.Draw(t); text(dd,(90,180),cnt,26,WHITE,(120,70,30,255),2)
    cv.alpha_composite(t,(tx+i*200,y))
text(d,(tx+190,y+235),'奖励格 reward_tile 180×212',18,BROWN)
plate=L(R+'stall/plate.png'); row=ns(plate,560,110,30,30,33,33)
locked=ImageEnhance.Color(row).enhance(0.25); locked=ImageEnhance.Brightness(locked).enhance(0.88)
ly=y+290; cv.alpha_composite(locked,(60,ly)); text(d,(120,ly+55),'冷冻面团 · 传承 3 次后开放',24,(110,100,90,255),anchor='lm')
cv.alpha_composite(lock,(60+560-90,ly+19)); text(d,(340,ly+135),'锁定徽章 lock_badge 72×72（锁定行 = 代码把行底去色压暗 + 徽章，不另画遮罩）',18,BROWN)
cv.alpha_composite(ns(plate,300,110,30,30,33,33),(700,ly)); cv.alpha_composite(lock,(700+300-90,ly+19))
# Section B: reused
by=640; text(d,(40,by),'B. 已有部件直接复用（主页同一套，不再画）',26,BROWN,anchor='lm')
pon=L(R+'stall/price_on.png'); poff=L(R+'stall/price_off.png'); dang=L(R+'kit/btn_danger.png'); sec=L(R+'stall/batch.png')
bx=60; byy=by+40
for im,s,c in [(pon,'领取',WHITE),(poff,'未解锁',WHITE),(dang,'删除存档',WHITE)]:
    cv.alpha_composite(im,(bx,byy)); text(d,(bx+132,byy+38),s,32,c,(60,60,60,160),2); bx+=290
cv.alpha_composite(ns(sec,200,70,15,15,30,30),(bx,byy+10)); text(d,(bx+100,byy+44),'算了',28,BROWN); bx+=230
text(d,(560,byy+120),'主按钮 price_on / 灰 price_off / 危险 btn_danger（已有，同形，确认不重画）/ 次按钮 batch',18,BROWN)
py=byy+160
lt=ns(L(R+'stall/level_track.png'),420,21,6,6,12,12); lf=ns(L(R+'stall/level_fill.png'),280,15,4,4,6,6)
cv.alpha_composite(lt,(60,py)); cv.alpha_composite(lf,(63,py+3)); text(d,(500,py+10),'Lv.12/20',22,BROWN,anchor='lm')
tr=ns(L(R+'stall/track.png'),420,30,9,9,15,15); fl=ns(L(R+'stall/fill.png'),300,24,6,6,9,9)
cv.alpha_composite(tr,(760,py-4)); cv.alpha_composite(fl,(763,py-1)); text(d,(1200,py+10),'3:20:15',22,BROWN,anchor='lm')
text(d,(560,py+50),'进度条：level_track/level_fill（细）、track/fill（粗）',18,BROWN)
cy=py+90; npl=L(R+'stall/nameplate.png')
for i,(ic,s) in enumerate([(coin.resize((60,62)),'1.32亿'),(gem.resize((62,52)),'9,999')]):
    chip=ns(npl,260,60,18,18,33,33); cx=60+i*300; cv.alpha_composite(chip,(cx+20,cy)); cv.alpha_composite(ic,(cx,cy-2)); text(d,(cx+160,cy+30),s,28,BROWN)
tab=ns(L(R+'stall/tab_on.png'),230,81,18,15,42,42)
fr=L(R+'stall/frame.png'); railstrip=ns(fr,620,140,111,20,51,51).crop((0,0,620,111))
cv.alpha_composite(railstrip,(700,cy-30)); cv.alpha_composite(tab,(720,cy+30))
text(d,(835,cy+72),'研究中',30,(220,70,40,255)); text(d,(1010,cy+60),'已完成',30,WHITE); text(d,(1180,cy+60),'全部',30,WHITE)
text(d,(560,cy+130),'货币条 nameplate + icon_coin / icon_gem；页签 = 面板横栏 + tab_on（和主页手艺/设备/员工一样）',18,BROWN)
# Section C: full page
fy=cy+190; text(d,(40,fy),'C. 整页框示意：直接用主页面板 frame.png 九宫拉高（研发/配料/全球/传承/季票/王朝 统一这一套，去掉旧桂冠框和紫色）',24,BROWN,anchor='lm')
pg=ns(fr,720,1080,111,66,51,51); pd=ImageDraw.Draw(pg)
text(pd,(360,48),'研发',44,WHITE,MINT,3); pg.alpha_composite(close.resize((96,98)),(720-110,4))
st=ns(strip,640,72,36,36,52,52); pg.alpha_composite(st,(40,140)); text(pd,(360,174),'进行中',30,WHITE,MINT,2)
r1=ns(plate,640,120,30,30,33,33); pg.alpha_composite(r1,(40,230)); text(pd,(80,270),'冷冻面团',30,BROWN,anchor='lm'); text(pd,(80,310),'研究 2:30:00 后完成',22,(120,90,60,255),anchor='lm')
pg.alpha_composite(ns(L(R+'stall/level_track.png'),220,21,6,6,12,12),(380,300)); pg.alpha_composite(ns(L(R+'stall/level_fill.png'),120,15,4,4,6,6),(383,303))
pg.alpha_composite(ns(strip,640,72,36,36,52,52),(40,380)); text(pd,(360,414),'可研究',30,WHITE,MINT,2)
r2=ImageEnhance.Brightness(ImageEnhance.Color(r1).enhance(0.25)).enhance(0.88); pg.alpha_composite(r2,(40,470)); text(pd,(80,530),'自动和面线 · 需要设备 Lv.50',28,(110,100,90,255),anchor='lm'); pg.alpha_composite(lock,(40+640-90,494))
pg.alpha_composite(r1,(40,610)); text(pd,(80,670),'石窑火候',30,BROWN,anchor='lm'); b2=pon.resize((200,68)); pg.alpha_composite(b2,(460,636)); text(pd,(560,666),'研究',28,WHITE,(60,60,60,160),2)
pg.alpha_composite(ns(strip,640,72,36,36,52,52),(40,760)); text(pd,(360,794),'完成奖励',30,WHITE,MINT,2)
for i,(ic,cnt) in enumerate([(coin,'×500'),(gem,'×20'),(coin,'×2万')]):
    t=tile.copy(); t.alpha_composite(ic,((180-ic.width)//2,30+(110-ic.height)//2)); dd=ImageDraw.Draw(t); text(dd,(90,180),cnt,26,WHITE,(120,70,30,255),2)
    t=t.resize((150,177)); pg.alpha_composite(t,(80+i*200,850))
cv.alpha_composite(pg.resize((540,810)),(60,fy+30))
# dialog comparison
dg=ns(L(R+'kit/dialog_frame.png'),720,560,150,54,54,54); dgd=ImageDraw.Draw(dg); text(dgd,(360,70),'经营加速',44,WHITE,MINT,3); dg.alpha_composite(close.resize((96,98)),(720-118,14))
dg.alpha_composite(ns(strip,600,72,36,36,52,52),(60,180)); text(dgd,(360,214),'看段视频，收入 ×2',30,WHITE,MINT,2)
dg.alpha_composite(pon,(228,420)); text(dgd,(360,458),'看视频',32,WHITE,(60,60,60,160),2)
cv.alpha_composite(dg.resize((540,420)),(700,fy+30)); text(d,(970,fy+470),'弹窗：dialog_frame + 新关闭钮 + 分区条（同一套）',18,BROWN)
text(d,(970,fy+520),'九宫：close_btn 不拉伸；section_strip 左右 52、上下不拉；',18,BROWN)
text(d,(970,fy+550),'reward_tile 不拉伸（图标井约 14,15,152,136；数量胶囊约 21,164,138,32）；lock_badge 不拉伸',18,BROWN)
cv.convert('RGB').save(sys.argv[1], quality=88)
print(cv.size)
