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
 float t=tick*activity, longTurn=t*(.11+.13*(1.-p.y*p.y));
 float sn=sin(longTurn),cs=cos(longTurn);
 p.xz=mat2(cs,-sn,sn,cs)*p.xz;
 vec3 s=vec3(seed,seed*.53+1.7,seed*.31-2.);
 float broad=psNoise(p*7.+s+vec3(.12,-.17,.09)*t);
 float twist=psNoise(p.zxy*15.+s+vec3(-.16,.06,.19)*t);
 float flow=psNoise(p*24.+(broad*2.+twist)+s+vec3(.38,-.25,.21)*t);
 // Fade unresolved detail at long distances rather than generating shimmer.
 float pixel=max(length(dFdx(p)),length(dFdy(p)));
 float cells=psNoise(p*76.+s+vec3(-.68,.24,.55)*t+flow*.92);
 float edge=(smoothstep(.28,.61,cells)-.5)*(1.-smoothstep(.004,.018,pixel));
 float spot=1.-smoothstep(.15,.33,.56*broad+.44*twist);
 float burst=pow(max(0.,flow*1.41-.41),4.)*(.70+.30*sin(t*1.63+twist*13.));
 return clamp(.53+.39*(flow-.5)+.49*edge-.42*spot+.23*burst,0.,1.);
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
uniform float tick,seed,activity;
varying vec2 st;
void main(){
 float r=length(st)*2.9;
 float falloff=max(r-1.,0.);
 float a=atan(st.y,st.x);
 float t=tick*activity;
 float wind=sin(a*5.-t*.31+seed)+.27*cos(a*9.+t*.4);
 float fibers=pow(.5+.5*cos(a*17.+wind*1.2+falloff*9.-t*.45+seed),3.);
 float plumes=pow(.5+.5*sin(a*6.+wind*.8+t*.27+seed),5.);
 float rim=smoothstep(.96,1.023,r)*exp(-falloff*12.)*.18;
 float glow=smoothstep(1.,1.087,r)*exp(-falloff*2.9)*(.046+.11*fibers+.12*plumes);
 float mask=1.-smoothstep(2.05,2.88,r);
 gl_FragColor=vec4(mix(tint,vec3(1.,.67,.40),clamp(fibers*.14,0.,1.)),(rim+glow)*mask);
}`;

const prominenceVS=`
attribute vec4 arc;
uniform float tick,seed,activity;
varying float light;
varying float warm;
void main(){
 float t=tick*activity;
 float cycle=fract((t+arc.y)/arc.z);
 float pulse=smoothstep(.04,.17,cycle)*(1.-smoothstep(.29,.51,cycle));
 float h=max(0.,sin(3.14159265*arc.x));
 float packet=.62+.38*sin((arc.x*4.-cycle*5.)*6.28318+arc.y);
 light=pulse*(.22+.78*pow(h,.6))*packet*arc.w;
 warm=h;
 float offset=h*(.019*sin(t*.78+arc.y)+.025*pulse);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+offset),1.);
}`;
const prominenceFS=`
uniform vec3 tint; varying float light,warm;
void main(){gl_FragColor=vec4(mix(tint,vec3(1.,.91,.69),warm*.28),light*.79);}
`;

// Separate shell and loops share one simulation clock. The star remains the
// only selectable mesh; these meshes supplement its halo, not the catalog.
export function addStellarAtmosphere(anchor,radius,color,seed,activity,{solar=false}={}){
 const rand=rng(seed+127);
 const clock=unit(0), tint=new T.Color(color).convertLinearToSRGB();
 const uniforms={radius:unit(radius),tint:unit(tint),seed:unit((seed%967)*.041),tick:clock,activity:unit(activity)};
 coronaGeometry??=new T.PlaneGeometry(2,2);
 const shell=new T.Mesh(coronaGeometry,new T.ShaderMaterial({
  uniforms,vertexShader:coronaVS,fragmentShader:coronaFS,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 }));
 // Vertex shader billboards to 2.9 stellar radii; CPU geometry has unit bounds.
 shell.frustumCulled=false;
 anchor.add(shell);

 const vertices=[],arcs=[],point=new T.Vector3();
 const count=solar?13:7, segments=22;
 for(let i=0;i<count;i++){
  const lon=i/count*tau+rand()*.53,lat=(rand()-.5)*1.44;
  const center=new T.Vector3(Math.cos(lon)*Math.cos(lat),Math.sin(lat),Math.sin(lon)*Math.cos(lat));
  const east=new T.Vector3(-Math.sin(lon),0.,Math.cos(lon));
  const north=new T.Vector3().crossVectors(center,east);
  const span=.065+rand()*.135, height=.059+rand()*.17, phase=rand()*21, cycle=8+rand()*10, skew=(rand()-.5)*.18;
  for(let strand=0;strand<3;strand++)for(let j=0;j<segments;j++)for(let end=0;end<2;end++){
   const u=(j+end)/segments,h=Math.sin(u*Math.PI),side=(strand-1)*.013;
   point.copy(center).addScaledVector(east,(2*u-1)*span+skew*h).addScaledVector(north,side+h*.12*Math.sin(u*2.5+lon));
   point.normalize().multiplyScalar(radius*(.997+h*(height+side)));
   vertices.push(point.x,point.y,point.z);
   arcs.push(u,phase+strand*.066,cycle,(strand===1?.72:.40));
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('arc',new T.Float32BufferAttribute(arcs,4));
 const loops=new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms:{...uniforms,tint:unit(tint.clone().lerp(new T.Color(solar?'#ff6d36':'#ff9865').convertLinearToSRGB(),solar?.65:.26))},
  vertexShader:prominenceVS,fragmentShader:prominenceFS,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 }));
 anchor.add(loops);
 return clock;
}
