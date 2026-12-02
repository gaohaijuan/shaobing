# Splits the approved rover sprite (stage-global/rover_body.png, before
# 2026-12-02) into an empty rover and the box stack, so the rover can drive
# in empty and be loaded at the airlock (producer 2026-12-02).
# Usage: python split_rover.py <dir holding the original rover_body.png>
import sys
from PIL import Image
D=sys.argv[1].rstrip('/\\')+'/'
im=Image.open(D+'rover_body.png').convert('RGBA')
w,h=im.size
body=im.copy(); cargo=Image.new('RGBA',(w,h),(0,0,0,0))
P=im.load(); B=body.load(); C=cargo.load()
def green(p): return p[1]>p[0]+10 and p[1]>p[2]
def orange(p): return p[0]>170 and p[0]-p[1]>60 and p[2]<90 and p[3]>0
for y in range(0,50):
    for x in range(126 if y<44 else 134, w if y<44 else 217):
        p=P[x,y]
        if p[3]==0 or green(p): continue
        C[x,y]=p; B[x,y]=(0,0,0,0)
# Strap ends hanging over the bed: move them to the cargo layer and patch the
# bed from a clean column (the bed is the same all along).
for y in range(49,54):
    for x in list(range(152,170))+list(range(186,204)):
        p=P[x,y]
        if orange(p) and y>=50:
            C[x,y]=p; B[x,y]=P[175,y]
bb=cargo.getbbox(); print('cargo bbox', bb)
cargo.crop(bb).save(D+'rover_cargo.png'); body.save(D+'rover_body_empty.png')
