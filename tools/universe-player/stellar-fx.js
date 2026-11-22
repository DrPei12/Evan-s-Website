import * as T from 'three';
import {rng,tau} from './system.js';

// The field deliberately uses spherical object coordinates, never UV longitude.
export const photosphereGLSL=`
float psHash(vec3 cell) {
 cell=fract(cell*.1031); cell+=dot(cell,cell.yzx+33.33);
 return fract((cell.x+cell.y)*cell.z);
}
float psNoise(vec3 p) {
 vec3 c=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 k=vec2(0.,1.);
 return mix(mix(mix(psHash(c),psHash(c+k.yxx),f.x),
                mix(psHash(c+k.xyx),psHash(c+k.yyx),f.x),f.y),
            mix(mix(psHash(c+k.xxy),psHash(c+k.yxy),f.x),
                mix(psHash(c+k.xyy),psHash(c+1.),f.x),f.y),f.z);
}
float surfaceActivity(vec3 p,float tick,float seed,float activity){
 vec3 s=vec3(seed,seed*.53+1.7,seed*.31-2.);
 // Convection is local. The texture has no global phase shift or advection.
 float broad=psNoise(p*14.+s);
 float cell=psNoise(p*vec3(123.,150.,131.)+s+broad*1.15);
 float phase=psNoise(p*90.+s+vec3(8.4,2.1,5.9));
 float granule=smoothstep(.32,.73,cell);
 float channel=1.-smoothstep(.025,.15,abs(cell-.46));
 float pixel=max(length(dFdx(p)),length(dFdy(p)));
 float detail=1.-smoothstep(.003,.015,pixel);
 float evolution=.047*sin(tick*activity*(.50+phase*.37)+phase*28.4);
 return clamp(.58+.14*(broad-.5)+detail*(.23*(granule-.50)-.058*channel+evolution),0.,1.);
}
vec2 solarRegion(vec3 p,vec3 center,float size,float sub){
 vec3 offset=p-normalize(center);
 float dist=dot(offset,offset)/size;
 if(dist>5.5)return vec2(0.);
 float network=psNoise(p*117.+center*31.4);
 float penumbra=1.-smoothstep(.16,.41,dist);
 float umbra=1.-smoothstep(.018,.064,dist*(.83+.34*network));
 float plage=exp(-dist*.56)*smoothstep(.32,.79,network)*sub*(1.-smoothstep(4.4,5.5,dist));
 return vec2(plage,max(.54*penumbra,umbra));
}
vec3 solarPhotosphere(vec3 p,float tick,float facing,float textureTone){
 // A slow differential twist sets the direction of the bright fibrils. Each
 // patch expands and fades on its own phase around that field.
 float phase=psNoise(3.7*p+vec3(.3,6.1,2.8));
 float breath=sin(tick*(.56+.49*phase)+phase*18.);
 vec3 tangent=vec3(p.z,.22*p.x,-p.x);
 vec3 field=p+tangent*(.15*phase+.027*breath);
 float cells=psNoise(field*10.+phase*2.);
 vec3 fold=field+vec3(.049,-.028,.041)*sin(9.*p.yzx+5.*cells+breath*.58);
 float lanes=psNoise(fold*vec3(19.,31.,16.)+2.6*cells);
 float ridge=1.-smoothstep(.04,.28,abs(lanes-.51));
 float face=max(facing,0.);
 float resolved=1.-smoothstep(.012,.037,max(length(dFdx(p)),length(dFdy(p))));
 float fine=resolved*(psNoise(fold*59.+lanes*2.)-.5);
 vec2 group=solarRegion(p,vec3(-.39,.36,.86),.019,1.)
           +solarRegion(p,vec3(-.49,.30,.83),.012,.82);
 vec2 other=solarRegion(p,vec3(.39,.02,.91),.028,.88);
 float thermal=clamp(.46+.58*(cells-.5)+.37*(textureTone-.46)
              +resolved*(.18*ridge+.14*(lanes-.5))+.11*fine
              +.07*breath+.18*(group.x+other.x)-.42*max(group.y,other.y),0.,1.);
 vec3 glow=mix(vec3(.63,.49,.37),vec3(1.,.995,.94),smoothstep(.12,.76,thermal));
 vec3 limb=mix(vec3(.96,.80,.62),vec3(1.),pow(face,.57));
 return glow*limb;
}`;

const unit=value=>({value});
let coronaGeometry;
const coronaVS=`
uniform float radius; varying vec2 st;
void main(){
 st=position.xy;
 vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
 float ratio=min(radius/max(-center.z,.00001),.86);
 float projected=radius*2.9*inversesqrt(1.-ratio*ratio);
 gl_Position=projectionMatrix*(center+vec4(position.xy*projected,0.,0.));
}`;
const coronaFS=`
uniform vec3 tint;
uniform float tick,seed,activity,solar;
varying vec2 st;
void main(){
 float r=length(st)*2.9;
 float falloff=max(r-1.,0.);
 float a=atan(st.y,st.x);
 float t=tick*activity;
 float quiet=.83+.17*sin(t*.16+sin(a*11.+seed)*2.1);
 float wind=sin(a*5.+seed)+.27*cos(a*9.);
 float fibers=pow(.5+.5*cos(a*24.+wind*1.2+falloff*9.+seed),3.);
 float spokes=pow(.5+.5*cos(a*149.+2.4*sin(a*43.)+seed),4.);
 float rim=smoothstep(.987,1.012,r)*exp(-falloff*mix(12.,44.,solar))*(.12+.17*spokes)*quiet;
 float glow=smoothstep(1.,1.063,r)*exp(-falloff*mix(4.9,12.,solar))*(.016+.047*fibers)*quiet;
 rim+=solar*smoothstep(.986,1.015,r)*exp(-falloff*19.)*(.20+.17*fibers);
 glow+=solar*smoothstep(1.,1.055,r)*exp(-falloff*6.3)*(.045+.09*fibers)*quiet;
 float mask=1.-smoothstep(1.58,2.50,r);
 gl_FragColor=vec4(mix(tint,vec3(1.,.53,.18),clamp(fibers*.20,0.,1.)),(rim+glow)*mask);
}`;

const prominenceVS=`
attribute vec4 arc;
uniform float tick,seed,activity,solar;
varying float light;
varying float warm;
void main(){
 float t=tick*activity;
 float phase=t*(.14+2./arc.z)+arc.y;
 float pulse=.73+.27*sin(phase);
 float h=max(0.,sin(3.14159265*arc.x));
 // Only the plasma inside a rooted arc evolves visibly; the tube stays put.
 float packet=mix(.78+.22*sin(arc.x*13.-phase+arc.y*.19),.28+.72*pow(.5+.5*cos(arc.x*10.-t*1.65+arc.y*.36),2.),solar);
 light=pulse*(.44+.56*pow(h,.6))*packet*arc.w;
 warm=h;
 float offset=h*(.004*sin(phase)+solar*.031*sin(phase*2.2+arc.x*2.));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+offset),1.);
}`;
const prominenceFS=`
uniform vec3 tint; varying float light,warm;
void main(){gl_FragColor=vec4(mix(tint,vec3(1.,.91,.69),warm*.28),min(1.,light*.95));}
`;

// Separate shell and loops share one simulation clock. The star remains the
// only selectable mesh; these meshes supplement its halo, not the catalog.
export function addStellarAtmosphere(anchor,radius,color,seed,activity,{solar=false}={}){
 const rand=rng(seed+127);
 const clock=unit(0), tint=new T.Color(color).convertLinearToSRGB();
 const uniforms={radius:unit(radius),tint:unit(tint),seed:unit((seed%967)*.041),tick:clock,activity:unit(activity),solar:unit(solar?1:0)};
 coronaGeometry??=new T.PlaneGeometry(2,2);
 const shell=new T.Mesh(coronaGeometry,new T.ShaderMaterial({
  uniforms,vertexShader:coronaVS,fragmentShader:coronaFS,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 }));
 // Vertex shader billboards to 2.9 stellar radii; CPU geometry has unit bounds.
 shell.frustumCulled=false;
 anchor.add(shell);

 const vertices=[],arcs=[],point=new T.Vector3();
 const count=solar?6:4, segments=solar?42:25;
 const regions=[[.25,.24,.24,.26],[.34,.08,.13,.14],[2.06,-.39,.19,.18],[2.75,.29,.22,.23],[-1.4,.45,.16,.18],[-2.64,-.25,.18,.15]];
 for(let i=0;i<count;i++){
  const [lon,lat,fixedSpan,fixedHeight]=solar?regions[i]:[i/count*tau+rand()*.53,(rand()-.5)*1.44,0,0];
  const center=new T.Vector3(Math.cos(lon)*Math.cos(lat),Math.sin(lat),Math.sin(lon)*Math.cos(lat));
  const east=new T.Vector3(-Math.sin(lon),0.,Math.cos(lon));
  const north=new T.Vector3().crossVectors(center,east);
  const along=solar?north:east, across=solar?east:north;
  const span=fixedSpan||.073+rand()*.072, height=fixedHeight||.055+rand()*.092;
  const phase=rand()*21, cycle=24+rand()*16, skew=(rand()-.5)*.12, strandCount=solar?(i===0?11:5):4;
  for(let strand=0;strand<strandCount;strand++)for(let j=0;j<segments;j++)for(let end=0;end<2;end++){
   const u=(j+end)/segments,h=Math.sin(u*Math.PI),side=(strand-(strandCount-1)*.5)*.005;
   const curl=Math.sin(u*4.8+lon+strand*.37)*.032*h;
   point.copy(center).addScaledVector(along,(2*u-1)*span+skew*h+curl).addScaledVector(across,side+h*.102*Math.sin(u*2.6+lon+strand*.085));
   point.normalize().multiplyScalar(radius*(.997+Math.pow(h,.91)*(height+side+curl*.27)));
   vertices.push(point.x,point.y,point.z);
   arcs.push(u,phase+strand*.79,cycle,(solar?1.23:i===0?.86:.47)*(.85-.19*Math.abs(strand/strandCount-.5)));
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('arc',new T.Float32BufferAttribute(arcs,4));
 const loops=new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms:{...uniforms,tint:unit(tint.clone().lerp(new T.Color(solar?'#ffc47e':'#ff9865').convertLinearToSRGB(),solar?.65:.26))},
  vertexShader:prominenceVS,fragmentShader:prominenceFS,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 }));
 anchor.add(loops);
 return clock;
}
