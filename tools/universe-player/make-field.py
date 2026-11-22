from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
rng=np.random.default_rng(27581)
n=1920
z,x=np.mgrid[-18:18:complex(n),-18:18:complex(n)].astype('float32')
def noise(scale,x=x,z=z):
    grid=rng.normal(size=(scale+5,scale+5)).astype('float32')
    return map_coordinates(grid,[2+(z+18)*scale/36,2+(x+18)*scale/36],mode='wrap',order=3)
def fbm(scales):
    return sum(noise(s)*a for s,a in scales)
r=np.hypot(x,z);theta=np.arctan2(z,x)
warp=fbm([(13,.17),(38,.065),(94,.027)])
turb=fbm([(35,.58),(80,.35),(180,.24),(450,.14),(790,.085)])
spiral=2.13*np.log(np.maximum(r,2.7)/4.2)+.17*np.sin(r*.68)+.36
az=theta-spiral
sx=r*np.cos(az);sz=r*np.sin(az)
fil=.52*noise(123,sx*.51,sz*1.82)+.29*noise(255,sx*.57,sz*1.91)+.19*noise(570,sx*.70,sz*1.65)
gas=np.zeros_like(r); dust=gas.copy(); nursery=gas.copy()
for i in range(4):
    phase=az-i*np.pi/2-.14*np.sin(r*.66+i*2)-warp*.67
    weight=[1.,.44,.87,.39][i]
    direct=np.arctan2(np.sin(phase),np.cos(phase))
    width=.16+ .34/(1+r*.18)
    branch=.23+.18*np.sin(.50*r+i)+.05*fil
    gas+=weight*(.69*np.exp(-(direct/(width*1.35))**2)+.31*np.exp(-((direct-branch)/.115)**2))
    dust+=weight*np.exp(-((direct+.12+.032*turb)/(.059+.09/(1+r*.17)))**2)
    nursery+=np.exp(-((direct-.09)/.11)**2)*weight
inner=np.clip((r-2.3)/1.8,0,1);fade=np.clip((16.1-r+.42*turb)/4.4,0,1)**1.45
hot=gas*inner*fade*(.38+np.maximum(0,.80+.67*turb+.44*fil)**1.45)*np.exp(-r/17)
spur=np.exp(-((np.arctan2(np.sin(theta-.72*np.log(np.maximum(3.,r)/8.2)),np.cos(theta-.72*np.log(np.maximum(3.,r)/8.2))))/.12)**2)*np.exp(-((r-8.2)/2.2)**2)
hot+=.34*spur*(.64+.32*turb)
obscure=np.clip((dust*.76+.37*gas)*np.maximum(0,.92+turb*.46+fil*.75)*inner*fade,0,.95)
old=np.exp(-r/8.8)*fade*(.77+.09*turb+.07*fil+.41*gas)
hii=np.maximum(0,turb+.78*fil-.58)**1.9*(.23+.77*nursery)*fade*inner
image=np.stack([old,hot*.79,hii,.20+.77*obscure],axis=-1)
Image.fromarray(np.uint8(np.clip(image,0,1)*255)).save(Path(__file__).parent/'atlas'/'field.webp',lossless=True,method=4)
