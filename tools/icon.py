"""タブとホーム画面のアイコン（絵本の表紙と同じ色）：app/icon.png・apple-icon.png・favicon.ico"""
import sys,os,math
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/' if os.path.basename(os.path.dirname(os.path.abspath(__file__)))=='tools' else os.path.expanduser('~/Developer/tj-web3-20261224/')
O=sys.argv[1] if len(sys.argv)>1 else R+'app/'
os.makedirs(R+'.stills',exist_ok=True);T=R+'.stills/kiri.ttf'
f=TTFont(R+'public/fonts/tj-kirigami-v3.woff2');f.flavor=None;f.save(T)
RED=(255,90,95);NAVY=(31,45,107);TEAL=(70,206,200);SKY=(47,176,196);YEL=(255,212,94);WH=(255,255,255)
def icon(n,flat=False,small=False):
    k=4;S=n*k;m=Image.new('L',(S,S),0);ImageDraw.Draw(m).rounded_rectangle([0,0,S-1,S-1],0 if flat else int(S*.21),fill=255)
    a=Image.new('RGB',(S,S),RED);d=ImageDraw.Draw(a)
    def wave(y,h,c,ph): d.polygon([(0,S),*[(x,S*(y+h*math.sin(x/S*math.pi*2.1+ph))) for x in range(0,S+8,8)],(S,S)],fill=c)
    if not small: wave(.72,.035,TEAL,.4);wave(.82,.035,SKY,2.6);wave(.925,.028,NAVY,1.1)
    fs=int(S*(.76 if small else .66));ft=ImageFont.truetype(T,fs);w=0 if small else int(S*.024)
    b=d.textbbox((0,0),'TJ',font=ft);x=(S-(b[2]-b[0]))/2-b[0];y=(S-(b[3]-b[1]))/2-b[1]-(0 if small else S*.055)
    if not small: d.text((x+S*.03,y+S*.034),'TJ',font=ft,fill=NAVY,stroke_width=w,stroke_fill=NAVY)
    d.text((x,y),'TJ',font=ft,fill=WH,stroke_width=w,stroke_fill=WH)
    a=a.convert('RGBA');a.putalpha(m);return a.resize((n,n),Image.LANCZOS)
if __name__=='__main__':
    icon(512).save(O+'icon.png',optimize=True);icon(180,flat=True).convert('RGB').save(O+'apple-icon.png',optimize=True)
    s=[icon(16,small=True),icon(32,small=True),icon(48)];s[2].save(O+'favicon.ico',sizes=[(16,16),(32,32),(48,48)],append_images=s[:2])
