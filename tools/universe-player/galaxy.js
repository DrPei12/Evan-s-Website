import * as T from 'three';
import {rng,tau} from './system.js';
const vert=`varying vec3 coord;void main(){coord=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const frag=`uniform sampler2D field;uniform float gain,shear,steps;uniform vec2 diskRotation;varying vec3 coord;
void main(){vec3 eye=cameraPosition,ray=normalize(coord-eye),inv=1./(ray+vec3(.0000001));vec3 lo=(-vec3(18.,2.5,18.)-eye)*inv,hi=(vec3(18.,2.5,18.)-eye)*inv;vec3 near=min(lo,hi),far=max(lo,hi);float enter=max(0.,max(near.x,max(near.y,near.z))),end=min(far.x,min(far.y,far.z));if(end<=enter)discard;float stepLen=(end-enter)/steps;float jitter=fract(dot(gl_FragCoord.xy,vec2(.75487766,.5698403)));vec3 sum=vec3(0.);float pass=1.;
for(int i=0;i<54;i++){if(float(i)>=steps)break;vec3 p=eye+ray*(enter+(float(i)+jitter)*stepLen);float r=length(p.xz);
// Sample the density wave in its rotating frame. Bounded shear keeps the
// observed arm structure coherent instead of winding the texture indefinitely.
vec2 q=vec2(diskRotation.x*p.x+diskRotation.y*p.z,-diskRotation.y*p.x+diskRotation.x*p.z);
float bend=-shear*(1.-smoothstep(2.,15.5,r)),b2=bend*bend;float cs=1.-.5*b2,sn=bend*(1.-b2/6.);q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);
vec4 f=texture2D(field,vec2(q.x/36.+.5,.5-q.y/36.));float w=.11*sin(q.y*.28+q.x*.19)*smoothstep(6.,14.,r);float h=abs(p.y-w);float wide=exp(-h/(.25+.015*r));float thin=exp(-h/(.085+.005*r));float bar=length(vec2(q.x*.90+q.y*.42,(-q.x*.42+q.y*.90)*2.22));float nuc=exp(-sqrt(bar*bar+10.*p.y*p.y)*.73);float amber=exp(-sqrt(r*r+5.*p.y*p.y)*3.6);vec3 emiss=f.r*vec3(.85,.64,.54)*wide + f.g*vec3(.42,.69,1.03)*thin*3.1 + f.b*vec3(2.24,.30,.85)*thin*.95+nuc*vec3(1.53,1.04,.69)+amber*vec3(2.30,1.75,1.17);float absorb=max(0.,(f.a-.20)/.77)*7.6*exp(-h/.14)+f.r*.095*wide;sum+=pass*emiss*stepLen;pass*=exp(-absorb*stepLen);}vec3 mapped=pow(1.-exp(-sum*1.39),vec3(.76));float strength=max(mapped.r,max(mapped.g,mapped.b));gl_FragColor=vec4(mapped,gain*smoothstep(.0002,.026,strength));}`;
export function fieldStars(points,colors,sizes,{glow=.8,perspective=90,max=8,additive=true,galactic=false}={}){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('tint',new T.Float32BufferAttribute(colors,3));geo.setAttribute('diam',new T.Float32BufferAttribute(sizes,1));
 const motion=galactic?`float r2=dot(point.xz,point.xz);float phase=tick*.27*inversesqrt(r2+9.);float cs=cos(phase),sn=sin(phase);point.xz=vec2(cs*point.x-sn*point.z,sn*point.x+cs*point.z);`:'';
 const mat=new T.ShaderMaterial({uniforms:{strength:{value:glow},persp:{value:perspective},maxSize:{value:max},dpr:{value:1},...(galactic?{tick:{value:0}}:{})},vertexShader:`attribute vec3 tint;attribute float diam;uniform float dpr,persp,maxSize;${galactic?'uniform float tick;':''}varying vec3 hue;varying float amount;void main(){vec3 point=position;${motion}vec4 v=modelViewMatrix*vec4(point,1.);gl_Position=projectionMatrix*v;float size=diam*persp/max(.001,-v.z);gl_PointSize=clamp(size,1.0,maxSize)*dpr;amount=min(1.,size*.86);hue=tint;}`,fragmentShader:`uniform float strength;varying vec3 hue;varying float amount;void main(){vec2 p=(gl_PointCoord-.5)*2.;float r=dot(p,p);if(r>1.)discard;float dotLight=exp(-r*6.)*.72+exp(-r*2.)*.28;gl_FragColor=vec4(hue,dotLight*strength*amount);}`,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending});
 return new T.Points(geo,mat);
}
export function makeGalaxy(texture){
 const scene=new T.Scene(),volume=new T.Mesh(new T.BoxGeometry(36,5,36),new T.ShaderMaterial({uniforms:{field:{value:texture},gain:{value:1},steps:{value:54},diskRotation:{value:new T.Vector2(1,0)},shear:{value:0}},vertexShader:vert,fragmentShader:frag,side:T.BackSide,transparent:true,depthWrite:false}));volume.renderOrder=-3;scene.add(volume);
 const random=rng(94135),gauss=()=>Math.sqrt(-2*Math.log(Math.max(1e-7,random())))*Math.cos(tau*random()),positions=[],colors=[],sizes=[];
 for(let i=0;i<93000;i++){let r,ang,h,tint;const t=random();if(t<.19){r=Math.abs(gauss())*2.65;ang=random()*tau;h=gauss()*.48/(1+r*.22);tint=[1,.76+.14*random(),.55+.16*random()];}
 else{r=.22+15.4*Math.sqrt(random()*.84+.16*random())*(.36+.64*Math.sqrt(random()));const arm=Math.floor(random()*4);ang=2.13*Math.log(Math.max(2.7,r)/4.2)+.17*Math.sin(r*.68)+.36+arm*Math.PI/2+.16*Math.sin(r*.66+arm*2)+gauss()*(t<.61?.21:1.55);h=gauss()*(.065+Math.pow(random(),5)*.52)+.11*Math.sin(r*Math.sin(ang)*.28+r*Math.cos(ang)*.19)*Math.min(1,r/13);tint=random()<.12?[1.,.55,.67]:random()<.48?[.54,.73,1.]:[.87,.87,1.];}
 positions.push(r*Math.cos(ang),h,r*Math.sin(ang));colors.push(...tint);sizes.push(.08+.47*random()**4+.95*random()**30);}
 const stars=fieldStars(positions,colors,sizes,{glow:.88,perspective:107,max:5.5,galactic:true});scene.add(stars);
 // Deliberately accelerated display time: stars orbit through a slower arm
 // pattern. Catalog landmarks stay at their recorded coordinates for picking.
 // Only uniforms change each frame; the 93,000-star buffers remain on the GPU.
 function update(time){const phase=time*.016;stars.material.uniforms.tick.value=time;volume.material.uniforms.diskRotation.value.set(Math.cos(phase),Math.sin(phase));volume.material.uniforms.shear.value=.12*Math.sin(time*.065);}
 return {scene,volume,stars,update};
}
