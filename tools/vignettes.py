"""Vignettes des conseils de draft : bande centrale de chaque splash art, en petit (splash/ -> splash/mini/).
À relancer après l'ajout d'un champion dans splash/ :  python3 tools/vignettes.py
Une image trop sombre est éclaircie. OFF décale le cadrage (en pixels du splash) quand le visage n'est pas au centre."""
import os
from PIL import Image, ImageEnhance, ImageStat
ROOT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"splash"); OUT=os.path.join(ROOT,"mini")
OFF={}
def main():
  os.makedirs(OUT,exist_ok=True); n=0
  for f in sorted(os.listdir(ROOT)):
    if not f.endswith(".webp"): continue
    im=Image.open(os.path.join(ROOT,f)).convert("RGB"); w,h=im.size; cw=int(h*0.72); x=(w-cw)//2+OFF.get(f[:-5],0)
    im=im.crop((x,0,x+cw,h)).resize((216,300),Image.LANCZOS)
    lum=ImageStat.Stat(im.crop((40,10,176,170)).convert("L")).mean[0]
    if lum<72: im=ImageEnhance.Brightness(im).enhance(min(1.6,72/max(lum,1)))
    im.save(os.path.join(OUT,f),quality=80,method=6); n+=1
  print(n,"vignettes")
if __name__=="__main__": main()
