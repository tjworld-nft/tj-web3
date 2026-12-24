"""`.stills/cut-*.png` → はしを消して public/book/still-*.webp"""
import glob,os,numpy as np
from PIL import Image
O='public/book/';t=0
def ramp(n):
    m=n*.13/1.26*.92;x=np.arange(n)+.5;d=np.minimum(x,n-x)/m;d=np.clip(d,0,1);return d*d*(3-2*d)
for f in sorted(glob.glob('.stills/cut-*-[lp].png')):
    a=np.asarray(Image.open(f).convert('RGB'));h,w=a.shape[:2];al=(np.outer(ramp(h),ramp(w))*255).round().astype('uint8')
    o=O+'still-'+os.path.basename(f)[4:-4]+'.webp';im=Image.fromarray(np.dstack([a,al]));im.save(o,quality=74,alpha_quality=60,method=6);im.save(o[:-4]+'avif',quality=55,speed=2);t+=os.path.getsize(o);print(os.path.basename(o),w,h,os.path.getsize(o)//1024,'KB',os.path.getsize(o[:-4]+'avif')//1024,'KB')
print(t//1024,'KB')
