import * as T from 'three';
import {rng,tau,deg} from './system.js';
import {hash} from './catalog.js';
import {trace,observer,columns,rows,phaseMax,critical,maxImpact} from './lens/rays.js';
import {turbulence} from './lens/noise.js';
import lensSource from './lens/lens.glsl';
import {addStellarAtmosphere,photosphereGLSL} from './stellar-fx.js';
const unit=value=>({value});let sphere,glowMap,lens;
function surface(){return sphere??=new T.SphereGeometry(1,88,56);}
export function halo(tint,size,opacity=.86){if(!glowMap){const c=document.createElement('canvas');c.width=c.height=192;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);for(const [r,v]of [[0,1],[.04,.95],[.10,.66],[.19,.29],[.36,.10],[.68,.025],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+v+')');ctx.fillStyle=g;ctx.fillRect(0,0,192,192);glowMap=new T.CanvasTexture(c);}const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:tint,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}));sprite.scale.setScalar(size);return sprite;}
const planetVS=`varying vec3 loc,norm,wp;varying vec2 st;void main(){loc=position;norm=normalize(mat3(modelMatrix)*normal);st=uv;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const noise=`float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n(vec3 p){vec3 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=vec2(0.,1.);return mix(mix(mix(hash3(cell),hash3(cell+a.yxx),f.x),mix(hash3(cell+a.xyx),hash3(cell+a.yyx),f.x),f.y),mix(mix(hash3(cell+a.xxy),hash3(cell+a.yxy),f.x),mix(hash3(cell+a.xyy),hash3(cell+1.),f.x),f.y),f.z);}float fb(vec3 p){float sum=0.,w=.5;for(int j=0;j<5;j++){sum+=n(p)*w;p=p.yzx*2.07+vec3(.4,1.3,3.1);w*=.52;}return sum;}`;
const surfFS=`varying vec3 loc,norm,wp;varying vec2 st;uniform vec3 tone,lightPos;uniform sampler2D image,coverage;uniform vec2 imageTexel;uniform float kind,seed,clock,photo,stellarRate,moonStyle,coverageSlot;`+noise+photosphereGLSL+`
// Historical satellite mosaics include invalid edge pixels. Sample inside their
// valid bounds, then join the two longitudes over a narrow, smooth transition.
vec3 globeMap(vec2 uv){
 float u=fract(uv.x),edge=min(u,1.-u);
 vec2 guard=imageTexel*vec2(2.5,1.5);
 vec2 safe=vec2(clamp(u,guard.x,1.-guard.x),clamp(uv.y,guard.y,1.-guard.y));
 vec3 color=texture2D(image,safe).rgb;
 float band=10.*imageTexel.x;
 if(edge<band){
  vec3 join=.5*(texture2D(image,vec2(guard.x,safe.y)).rgb+texture2D(image,vec2(1.-guard.x,safe.y)).rgb);
  color=mix(join,color,smoothstep(0.,band,edge));
 }
 return color;
}
void main(){vec3 p=normalize(loc),s=vec3(seed,seed*.33,seed*.72),N=normalize(norm),V=normalize(cameraPosition-wp);float limb=max(0.,dot(N,V));vec3 c;
if(kind<.5&&stellarRate>0.){float surface=surfaceActivity(p,clock,seed,stellarRate);vec3 low=tone*tone*.55;vec3 hot=mix(tone,vec3(1.),.36)*1.21;c=mix(low,hot,pow(surface,.81))*(.57+.43*pow(limb,.44));c+=tone*smoothstep(.69,.89,surface)*.12;gl_FragColor=vec4(c,1.);return;}
// Mapped moons skip the generic planet noise. The decoded preview and full
// texture share this path; use body-fixed spherical detail during fallback.
if(photo>.5){
 float lam=dot(N,normalize(lightPos-wp));
 bool decoded=imageTexel.x<.24;
 vec3 albedo=globeMap(st);
 if(moonStyle==1.){
  float haze=n(vec3(p.x*2.7,p.y*6.,p.z*2.7)+s);
  float veil=n(vec3(p.x*4.,p.y*18.,p.z*4.)+.8*haze+s);
  float hood=smoothstep(.43,.81,p.y+.12*(haze-.5));
  float band=sin(10.*p.y+2.8*haze+.55*p.x);
  float cloud=smoothstep(.53,.78,veil)*smoothstep(.20,.67,abs(p.y));
  float mapped=decoded?clamp((albedo.g-.39)*2.1,-.16,.16):0.;
  float wisps=n(vec3(p.x*29.,p.y*62.,p.z*29.)+s+vec3(veil*2.,haze,veil));
  float veilEdge=smoothstep(.20,.49,veil)*(1.-smoothstep(.57,.84,veil));
  float angular=max(length(dFdx(p)),length(dFdy(p)));
  float fine=(1.-smoothstep(.007,.026,angular))*veilEdge*(wisps-.5);
  float warmth=clamp(.52+.14*band+.32*(haze-.5)+mapped-.34*hood+.20*cloud+.26*fine,0.,1.);
  albedo=mix(vec3(.52,.34,.21),vec3(.99,.79,.46),warmth);
  float slant=pow(1.-limb,3.5);
  vec3 scatter=mix(vec3(.91,.66,.38),vec3(.68,.78,.83),smoothstep(.67,.99,slant));
  vec3 day=albedo*(.18+.91*pow(max(0.,lam),.63));
  c=mix(day,scatter*(.16+.77*smoothstep(-.26,.68,lam)),slant*.82);
 }else{
  float mapped=decoded?1.:0.;
  if(decoded&&coverageSlot>=0.){
   vec2 cell=vec2(mod(coverageSlot,3.),1.-floor(coverageSlot/3.));
   vec2 uv=(cell*vec2(258.,130.)+1.+vec2(fract(st.x),st.y)*vec2(256.,128.))/vec2(774.,260.);
   mapped=texture2D(coverage,uv).r;
  }
  if(mapped<.998){
   float broad=n(p*5.+s),relief=n(p*23.+2.*broad+s);
   float fine=n(p*72.+relief+s);
   float variation=.19*(broad-.5)+.17*(relief-.5)+.09*(fine-.5);
   // Retain the underlying gray level in muted mosaic areas. Black no-data
   // on Io and Triton needs a local display color before detail is blended.
   vec3 base=decoded&&coverageSlot<4.?albedo:tone*(coverageSlot==5.?.66:.69);
   vec3 modeled=base+variation;
   albedo=mix(modeled,albedo,smoothstep(0.,1.,mapped));
  }
  if(imageTexel.x>=1./64.){
   // Detail below the angular resolution of the emergency albedo is modeled.
   float plains=n(6.*p+s),marks=n(32.*p+s+1.35*plains);
   float grooves=1.-smoothstep(.015,.085,abs(marks-.49));
   float mottling=marks-.5;
   if(moonStyle==2.)albedo+=vec3(.20*mottling-.12*grooves);
   else if(moonStyle==3.)albedo+=vec3(.20,.10,.035)*mottling-.09*smoothstep(.64,.81,marks);
   else albedo+=vec3(.25*mottling+.065*grooves+.08*(plains-.5));
  }
  c=albedo*(.105+1.03*pow(max(0.,lam),.58));
 }
 gl_FragColor=vec4(c,1.);return;
}
float f=fb(p*3.9+s),filament=fb(p*11.+s+f*2.+clock*.012),gran=fb(p*84.+2.8*filament);
c=tone*(.74+.47*filament+.19*gran)*(.77+.23*sqrt(limb));c+=vec3(.17,.11,.07)*pow(filament,2.);gl_FragColor=vec4(c,1.);}`;
function irregularMoonGeometry(seed){
 // Use the sphere's indexed rings so neighbouring facets share normals and
 // the historical equirectangular mosaic keeps its original UV orientation.
 const geo=surface().clone(),pos=geo.attributes.position;
 const point=new T.Vector3();
 for(let i=0;i<pos.count;i++){
  point.fromBufferAttribute(pos,i);
  const {x,y,z}=point;
  const bump=.034*Math.sin(x*7+y*2+seed)*Math.cos(z*8+seed)+.022*Math.cos(y*15+3*x)*Math.sin(z*13);
  const crater=Math.exp(-((x-.63)**2+(y-.27)**2+(z-.71)**2)*13);
  const radius=1+bump-.15*crater;
  pos.setXYZ(i,x*radius*1.27,y*radius*.81,z*radius*.98);
 }
 geo.computeVertexNormals();
 // The first and last longitude share position, but carry distinct UVs.
 const normal=geo.attributes.normal,other=new T.Vector3();
 const {widthSegments:width,heightSegments:height}=geo.parameters;
 for(let row=0;row<=height;row++){
  const first=row*(width+1),last=first+width;
  if(row===0||row===height){
   point.set(0,0,0);
   for(let i=first;i<=last;i++)point.add(other.fromBufferAttribute(normal,i));
   point.normalize();
   for(let i=first;i<=last;i++)normal.setXYZ(i,point.x,point.y,point.z);
  }else{
   point.fromBufferAttribute(normal,first).add(other.fromBufferAttribute(normal,last)).normalize();
   normal.setXYZ(first,point.x,point.y,point.z);
   normal.setXYZ(last,point.x,point.y,point.z);
  }
 }
 return geo;
}
const exoplanetFS=`varying vec3 loc,norm,wp;uniform vec3 tone,lightPos;uniform float seed,kind,climate;`+noise+`
void main(){
 vec3 p=normalize(loc),N=normalize(norm),s=vec3(seed,seed*.33,seed*.72);
 float macro=n(p*2.6+s);
 float provinces=n(p*5.8+s+1.1*macro);
 float relief=n(p*19.+s+1.8*provinces);
 vec3 albedo;
 if(kind<2.5){
  float shear=.13*(macro-.5)+.055*(provinces-.5);
  float latitude=p.y+shear;
  float spacing=13.+mod(seed,16.);
  float belt=.5+.5*sin(spacing*latitude+seed*.31);
  float filaments=.5+.5*cos(latitude*spacing*3.6+3.2*relief);
  float stormLat=.55*sin(seed*3.),turn=seed*.83;
  vec3 center=vec3(cos(turn)*sqrt(1.-stormLat*stormLat),stormLat,sin(turn)*sqrt(1.-stormLat*stormLat));
  vec3 delta=p-center;delta.y*=2.;
  float oval=dot(delta,delta)*(23.+mod(seed,18.));
  float vortex=exp(-oval)*cos(oval*5.+1.4*relief);
  float deck=clamp(.16+.47*belt+.17*filaments+.33*(provinces-.38)+.32*vortex,0.,1.);
  if(kind<1.5){
   float hood=smoothstep(.38,.91,abs(p.y+.12*(macro-.5)));
   float banks=smoothstep(.31,.68,provinces+.09*cos(latitude*11.+seed));
   float wake=n(p*vec3(31.,47.,31.)+s+3.1*relief);
   float resolved=1.-smoothstep(.008,.029,max(length(dFdx(p)),length(dFdy(p))));
   deck=clamp(.17+.40*banks+.18*belt+.21*hood+.21*vortex+.17*(wake-.5)*resolved+.11*(relief-.5),0.,1.);
  }
  albedo=mix(tone*.35,mix(tone,vec3(1.,.97,.92),.49),deck);
 }else{
  float province=smoothstep(.34,.67,.68*macro+.32*provinces);
  float ridge=1.-smoothstep(.015,.13,abs(provinces-.52));
  float dust=n(p*47.+s+relief);
  albedo=mix(tone*.32,mix(tone,vec3(.86,.80,.70),.31),province);
  albedo*=.76+.44*relief+.20*dust;
  albedo+=tone*(ridge*.13);
  float coldCap=smoothstep(.60,.91,abs(p.y)+.19*(macro-.5))*max(0.,-climate);
  albedo=mix(albedo,vec3(.70,.72,.73),coldCap*.55);
  if(kind>3.5)albedo+=vec3(.85,.25,.035)*ridge*ridge*smoothstep(.4,.68,macro);
 }
 float lit=dot(N,normalize(lightPos-wp)),limb=max(0.,dot(N,normalize(cameraPosition-wp)));
 vec3 color=albedo*(.13+1.02*pow(max(lit,0.),.63));
 if(kind<2.5)color+=tone*pow(1.-limb,4.)*smoothstep(-.16,.52,lit)*.22;
 gl_FragColor=vec4(color,1.);
}`;
export function orb(radius,color,kind,seed,map=null,irregular=0){
 const geo=irregular?irregularMoonGeometry(seed):surface();
 const material=new T.ShaderMaterial({uniforms:{tone:unit(new T.Color(color).convertLinearToSRGB()),kind:unit(kind),climate:unit(0),seed:unit(kind>0&&!map?(seed>>>0)/4294967296*197.:seed%211*.297),clock:unit(0),stellarRate:unit(0),lightPos:unit(new T.Vector3()),image:unit(map),imageTexel:unit(new T.Vector2(1/(map?.image?.width||1),1/(map?.image?.height||1))),moonStyle:unit(0),coverageSlot:unit(-1),coverage:unit(null),photo:unit(map?1:0)},vertexShader:planetVS,fragmentShader:kind>0&&!map?exoplanetFS:surfFS});const mesh=new T.Mesh(geo,material);mesh.scale.setScalar(radius);mesh.userData.irregular=Boolean(irregular);return mesh;}
export function starColor(temp){return temp<3300?'#ff895e':temp<4600?'#ffc294':temp<6000?'#fff1c7':temp<7900?'#f5f7ff':'#a5ceff';}
export function addStar(anchor,radius,color,seed,updates=null){
 const sphere=orb(radius,color,0,seed);
 if(!updates){anchor.add(sphere,halo(color,radius*13,.87));return sphere;}
 const chroma=sphere.material.uniforms.tone.value;
 const stellarRate=chroma.b>chroma.r?.77:chroma.r-chroma.b>.31?1.18:1.0;
 sphere.material.uniforms.stellarRate.value=stellarRate;
 anchor.add(sphere);
 const coronaClock=addStellarAtmosphere(anchor,radius,color,seed,stellarRate);
 updates.push(t=>{sphere.material.uniforms.clock.value=t;coronaClock.value=t;});
 return sphere;
}
export function path(points,color='#7f94a5',alpha=.30){return new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false}));}
export function eccentric(mean,ecc,radius,inc=0,node=0,out=new T.Vector3()){
 let E=mean%tau;for(let i=0;i<5;i++)E-=(E-ecc*Math.sin(E)-mean%tau)/(1-ecc*Math.cos(E));
 const x=radius*(Math.cos(E)-ecc),z=-radius*Math.sqrt(1-ecc*ecc)*Math.sin(E);return out.set(x*Math.cos(node)+z*Math.sin(node),-z*Math.sin(inc),-x*Math.sin(node)+z*Math.cos(inc)*Math.cos(node));}
export function compact(anchor,family,color,r,seed){const globe=addStar(anchor,r,color,seed);const rot=new T.Group();anchor.add(rot);const field=new T.Group();field.rotation.z=.48;rot.add(field);const mag=family==='magnetar';for(let j=0;j<(mag?23:15);j++){const ang=j/(mag?23:15)*tau,pts=[];const radius=r*(2.1+1.8*Math.sin(ang*3+seed)**2);for(let k=0;k<100;k++){const th=.09+(Math.PI-.18)*k/99,rad=radius*Math.sin(th)**2;pts.push(new T.Vector3(rad*Math.sin(th)*Math.cos(ang),rad*Math.cos(th),rad*Math.sin(th)*Math.sin(ang)));}field.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:mag?0xee88e0:0x68bafa,transparent:true,opacity:mag?.26:.12,depthWrite:false})));}
 for(const sign of [-1,1]){for(let k=0;k<3;k++){const height=r*(7+k*3);const geo=new T.ConeGeometry(r*(.40+.35*k),height,42,16,true);geo.translate(0,-height/2,0);const beam=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:unit(new T.Color(mag?'#ba79ec':'#70c9fa'))},vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;varying vec2 st;void main(){gl_FragColor=vec4(tint,.20*pow(st.y,.75)*(.7+.3*sin(st.x*50.)));}'}));beam.rotation.z=sign>0?Math.PI:0;field.add(beam);}}return {globe,rot};}
export function hole(anchor,r){if(!lens){const table=new T.DataTexture(trace(),columns,rows+1,T.RedFormat,T.FloatType);table.minFilter=table.magFilter=T.NearestFilter;table.needsUpdate=true;lens={table,noise:turbulence()};}const uniforms={uRays:unit(lens.table),uNoise:unit(lens.noise),uZoom:unit(24),uTime:unit(0),uObserver:unit(observer),uCritical:unit(critical),uMaxImpact:unit(maxImpact),uPhaseMax:unit(phaseMax),uTableSize:unit(new T.Vector2(columns,rows+1)),uSize:unit(new T.Vector2(1,1)),uCamera:unit(new T.Vector3()),uUp:unit(new T.Vector3()),uRight:unit(new T.Vector3())};const slab=new T.Mesh(new T.PlaneGeometry(r*15,r*15),new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 uvScene;void main(){uvScene=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:lensSource,transparent:true,depthWrite:false}));anchor.add(slab);return(camera,time)=>{slab.quaternion.copy(camera.quaternion);uniforms.uCamera.value.copy(camera.position).sub(anchor.position).normalize();uniforms.uRight.value.set(1,0,0).applyQuaternion(camera.quaternion);uniforms.uUp.value.set(0,1,0).applyQuaternion(camera.quaternion);uniforms.uTime.value=time;};}
export function planetKind(row){const size=row.pl_rade||Math.pow(row.pl_bmasse||2,.30);const dense=row.pl_bmasse&&row.pl_bmasse/size**3>.72;
 if(size<=1.85||(size<=2.1&&dense))return row.pl_eqt>1000?4:3;
 return size<5.5?1:2;}
export function planetTone(row,kind){const tones=kind===1?(row.pl_eqt>750?['#cf977d','#c5b39e']:['#86b9bc','#adc4c6','#bca985','#a7a9be']):kind===2?(row.pl_eqt>900?['#cb916b','#bf7556','#ad9481']:['#94b6cf','#c69e82','#6fa9b9','#c4ac91']):kind===4?['#a96850','#966453']:['#a59788','#aba49b','#ac8468','#9e8883','#989a8f'];return tones[hash(row.pl_name)%tones.length];}
