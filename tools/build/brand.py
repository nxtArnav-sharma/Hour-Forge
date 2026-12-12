"""Package the supplied HourForge logo and generate installer artwork. Run from repo root with Pillow."""
from PIL import Image, ImageDraw, ImageFont
import random
from pathlib import Path
from math import sin

assets = Path('src/renderer/assets')
build = Path('build')
rng = random.Random(23)
ink = '#17191e'

# Retain the original transparent PNG. Ignore nearly invisible speckles
# when fitting the design to the small Windows icon sizes.
source = Image.open('assets/icon-source.png').convert('RGBA')
bounds = source.getchannel('A').point(lambda a: 255 if a > 80 else 0).getbbox()
symbol = source.crop(bounds)

def mark(size):
    tile = Image.new('RGBA', (1024, 1024))
    ImageDraw.Draw(tile).rounded_rectangle((0, 0, 1023, 1023), 215, '#fff5e4')
    emblem = symbol.copy()
    emblem.thumbnail((850, 850), Image.Resampling.LANCZOS)
    tile.alpha_composite(emblem, ((1024-emblem.width)//2, (1024-emblem.height)//2))
    return tile.resize((size, size), Image.Resampling.LANCZOS)

for file,size in [('build/icon-512.png',512),('build/icon.png',256),(assets/'mark.png',96)]:
    mark(size).save(file)
mark(256).save(build/'icon.ico',sizes=[(s,s) for s in (16,20,24,32,40,48,64,128,256)])
for state,color in dict(idle=None,playing='#4debab',blocked='#ffcb45',error='#ff4555',connecting='#87bcff',resting='#eda8ff').items():
    icon=mark(256)
    if color:
        ImageDraw.Draw(icon).ellipse((157,157,255,255),color,ink,12)
    for n in (16,20,24,32):
        icon.resize((n,n),Image.Resampling.LANCZOS).save(build/f'tray/tray-{state}-{n}.png')

# Dusk over the ridge. Work at native pixel resolution.
w,h=480,152
sky=Image.new('RGB',(w,h))
d=ImageDraw.Draw(sky)
def rgb(s): return bytes.fromhex(s)
def blend(a,b,t): return tuple(round(x*(1-t)+y*t) for x,y in zip(rgb(a),rgb(b)))
for y in range(h):
    t=min(1,y/95)
    d.line((0,y,w,y),blend('392e4e','fe8760',t*1.35) if t<.74 else blend('fe8760','ffcf77',(t-.74)/.26))
for _ in range(110):
    x,y=rng.randrange(w),rng.randrange(52)
    d.point((x,y),'#ffd5ac')
    if x%11==0:
        d.line((x-1,y,x+1,y),'#ffd5ac')
        d.line((x,y-2,x,y+2),'#ffd5ac')
d.ellipse((326,36,384,94),'#ffedaa')
for _ in range(42):
    x,y=rng.randrange(w),rng.randrange(34,88)
    for n in range(rng.randrange(2,6)):
        a=x+rng.randrange(21)
        d.line((a,y+n,a+rng.randrange(8,42),y+n),'#ffab71' if y>55 else '#d17372')
def pine(x,y,s,c):
    d.line((x,y,x,y-s),c)
    for i in range(3,s-2):
        r=int((i%s)*.19*rng.uniform(.42,1.16))
        d.line((x-r,y-s+i,x+r,y-s+i),c)
for j,(color,base) in enumerate([('#c05454',87),('#8a4051',99),('#522f48',108),('#32273c',122),('#191b29',145)]):
    noise=0
    for x in range(w):
        noise=noise*.92+rng.uniform(-1.7,1.7)
        y=int(base+sin(x*.046+j*2)*8+sin(x*.091+3*j)*3+noise-abs(x-355)*.15)
        if j>1:y-=int(max(x-410,0)*.47)
        d.line((x,y,x,h),color)
        if j>=2 and rng.random()<.5:pine(x,y+3,rng.randint(5,j*5),color)
for x,s in [(411,38),(428,54),(440,41),(454,86),(471,65),(265,45),(254,31),(207,61)]:
    pine(x,134,s,'#191b29')
# Fire lookout with a lit window.
for x in (294,306):
    d.line((x,79,x,123),'#211d2a',2)
for y in (84,96,108):
    d.line((294,y,306,y+12),'#211d2a')
    d.line((306,y,294,y+12),'#211d2a')
d.rectangle((287,80,313,83),'#211d2a')
d.rectangle((291,71,309,80),'#211d2a')
d.polygon([(286,71),(300,64),(314,71)],'#211d2a')
d.line((305,68,305,53),'#211d2a')
d.point((305,52),'#fff3ab')
for x in range(293,309,4):d.rectangle((x,73,x+2,77),'#ffbc58')
sky.save(assets/'ridge.png')
for name in ('installerSidebar','uninstallerSidebar','installerHeader'):
    head=name.endswith('Header')
    page=Image.new('RGB',(150,57) if head else (164,314),'white' if head else ink)
    if not head:
        page.paste(sky.crop((243,0,407,152)),(0,162))
        p=ImageDraw.Draw(page)
        p.text((15,78),'HourForge',font=ImageFont.truetype('segoeuib.ttf',23),fill='white')
        p.text((16,113),'Steam playtime',font=ImageFont.truetype('segoeui.ttf',14),fill='#dedddd')
        p.text((16,131),'scheduler',font=ImageFont.truetype('segoeui.ttf',14),fill='#dedddd')
    logo=mark(36 if head else 44)
    page.paste(logo,(97,10) if head else (16,24),logo)
    for ext in ('bmp','png'):page.save(build/(name+'.'+ext))
