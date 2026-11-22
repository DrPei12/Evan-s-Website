import {DataTexture,CanvasTexture,RGBAFormat,RepeatWrapping,ClampToEdgeWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three';
function randomSource(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let mixed=Math.imul(seed^seed>>>15,1|seed);mixed=mixed+Math.imul(mixed^mixed>>>7,61|mixed)^mixed;return ((mixed^mixed>>>14)>>>0)/4294967296;};}
export function turbulence(){
 const random=randomSource(7297),size=256,data=new Uint8Array(size*size*4),lattices=[4,8,16,32,64,128].map(count=>({count,values:Float32Array.from({length:count**2},random)}));
 function value(layer,horizontal,vertical){const {count,values}=lattices[layer],px=horizontal*count,py=vertical*count,col=Math.floor(px),row=Math.floor(py);let ax=px-col,ay=py-row;ax=ax*ax*(3-2*ax);ay=ay*ay*(3-2*ay);const get=(dx,dy)=>values[((row+dy)%count)*count+(col+dx)%count];return (get(0,0)*(1-ax)+get(1,0)*ax)*(1-ay)+(get(0,1)*(1-ax)+get(1,1)*ax)*ay;}
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){const offset=4*(row*size+col);for(let ch=0;ch<3;ch++){const sample=level=>value(level,col/size+ch*.37,row/size+ch*.61);data[offset+ch]=255*(.52*sample(ch)+.28*sample(ch+1)+.14*sample(ch+2)+.06*sample(ch+3));}data[offset+3]=255;}
 const tex=new DataTexture(data,size,size,RGBAFormat);tex.wrapS=tex.wrapT=RepeatWrapping;tex.magFilter=LinearFilter;tex.minFilter=LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
export function starfield(){
 const random=randomSource(18273),map=document.createElement('canvas');map.width=4096;map.height=2048;const ctx=map.getContext('2d',{alpha:false});ctx.fillStyle='#000';ctx.fillRect(0,0,map.width,map.height);
 for(let idx=0;idx<77000;idx++){
  const posX=random()*map.width,posY=(.5+Math.asin(random()*2-1)/Math.PI)*map.height,power=random()**8,tint=random(),radius=.38+.8*power;
  const level=Math.round(80+174*power),red=tint<.22?level*.78:level,blue=tint>.74?level*.75:level;ctx.fillStyle='rgb('+Math.round(red)+','+Math.round(level*(tint>.74?.86:.93))+','+Math.round(blue)+')';ctx.beginPath();ctx.arc(posX,posY,radius,0,Math.PI*2);ctx.fill();
 }
 const tex=new CanvasTexture(map);tex.wrapS=RepeatWrapping;tex.wrapT=ClampToEdgeWrapping;tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;return tex;
}
