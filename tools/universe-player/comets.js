import * as T from 'three';
import {rng,tau} from './system.js';
import {cometPopulation} from './comet-populations.js';
import {cometState,cometPosition,cometGravity,cometActivity,isInterstellar,propagateDust} from './comet-dynamics.js';
export {cometPosition,cometActivity} from './comet-dynamics.js';
export const cometSpecs=cometPopulation({id:'sol',name:'太阳系'}).specs;

const plumeVertex=`
attribute float radius,opacity;
uniform float pixelScale;
uniform vec3 starPosition;
varying float alpha,scatter;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 vec4 view=viewMatrix*world;
 gl_Position=projectionMatrix*view;
 float size=radius*pixelScale*projectionMatrix[1][1]/max(.001,-view.z);
 gl_PointSize=clamp(size,1.,96.);
 alpha=opacity*min(1.,size*size);
 vec3 sun=normalize(starPosition-world.xyz),eye=normalize(cameraPosition-world.xyz);
 scatter=.78+.36*pow(max(0.,-dot(sun,eye)),4.);
}`;
const plumeFragment=`
uniform vec3 tint;
uniform float strength;
varying float alpha,scatter;
void main(){
 float r2=dot(gl_PointCoord-.5,gl_PointCoord-.5)*4.;
 float puff=exp(-3.8*r2)*(1.-smoothstep(.64,1.,r2));
 gl_FragColor=vec4(tint*scatter,alpha*strength*puff);
}`;
const coreVertex=`
varying vec3 place,normalWorld,local;
void main(){local=position;place=(modelMatrix*vec4(position,1.)).xyz;normalWorld=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);}`;
const coreFragment=`
uniform vec3 starPosition;
varying vec3 place,normalWorld,local;
void main(){
 vec3 n=normalize(normalWorld),light=normalize(starPosition-place);
 float grain=.82+.12*sin(local.x*31.+sin(local.z*18.))+.06*sin(local.y*51.);
 float sun=max(0.,dot(n,light));
 gl_FragColor=vec4(vec3(.18,.155,.132)*grain*(.11+1.15*sqrt(sun)),1.);
}`;
const comaVertex=`
uniform float radius;
varying vec2 disc;
void main(){vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);center.xy+=position.xy*radius;gl_Position=projectionMatrix*center;disc=position.xy;}`;
const comaFragment=`
uniform vec3 tint;
uniform float strength,tick,seed;
varying vec2 disc;
void main(){
 float r=length(disc),a=atan(disc.y,disc.x);
 float halo=.22*exp(-r*r*5.)+.36*exp(-r*r*28.);
 float jet=.025*pow(.5+.5*cos(a*3.+seed+tick*.043+r*1.8),8.)*exp(-r*3.8);
 float edge=1.-smoothstep(.73,1.,r);
 gl_FragColor=vec4(mix(tint,vec3(.93,.92,.86),exp(-r*r*40.)),(halo+jet)*strength*edge);
}`;

function particleGeometry(count){
 const geometry=new T.BufferGeometry();
 for(const [name,size] of [['position',3],['radius',1],['opacity',1]])geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(count*size),size).setUsage(T.DynamicDrawUsage));
 return geometry;
}
function roughNucleus(seed){
 const geometry=new T.IcosahedronGeometry(1,2),points=geometry.attributes.position;
 for(let j=0;j<points.count;j++){
  const x=points.getX(j),y=points.getY(j),z=points.getZ(j);
  const uneven=1+.14*Math.sin(x*5.3+y*2.1+seed)+.09*Math.sin(y*7.1-z*4.6);
  points.setXYZ(j,x*uneven,y*uneven*.76,z*uneven*.88);
 }
 geometry.computeVertexNormals();return geometry;
}
function seedParticles(count,random){
 return Array.from({length:count},()=>({age:random(),angle:random()*tau,cone:Math.sqrt(random()),beta:.06+1.1*random()**1.7,size:.55+.75*random(),ray:random()*tau}));
}
const fract=value=>value-Math.floor(value);
const smooth=(a,b,v)=>{const t=T.MathUtils.clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
function shorten(offset,limit){const length=offset.length();if(length>.00001)offset.multiplyScalar(limit*Math.tanh(length/limit)/length);return offset;}

export function makeComets(scene,population=cometPopulation({id:'sol',name:'太阳系'})){
 const {host,specs}=population,items=[],lines=[],entries=[],viewport=new T.Vector2(),origin=new T.Vector3();
 const viewProjection=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Sphere(),viewCenter=new T.Vector3();
 const disc=new T.PlaneGeometry(2,2),position=new T.Vector3(),velocity=new T.Vector3(),away=new T.Vector3(),lag=new T.Vector3(),plane=new T.Vector3(),offset=new T.Vector3();
 for(const spec of specs){
  const seed=spec.seed||Array.from(spec.id).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261),random=rng(seed);
  const anchor=new T.Group();anchor.name=spec.id;scene.add(anchor);
  const mesh=new T.Mesh(roughNucleus(seed%37),new T.ShaderMaterial({vertexShader:coreVertex,fragmentShader:coreFragment,uniforms:{starPosition:{value:origin}}}));
  mesh.scale.setScalar(spec.r);anchor.add(mesh);
  const fields=[];
  for(const [kind,count,color,blend,strength] of [['dust',960,spec.dust,T.NormalBlending,2.1],['ion',680,spec.ion,T.AdditiveBlending,1.8]]){
   const geometry=particleGeometry(count),material=new T.ShaderMaterial({vertexShader:plumeVertex,fragmentShader:plumeFragment,uniforms:{pixelScale:{value:320},tint:{value:new T.Color(color)},strength:{value:strength},starPosition:{value:origin}},transparent:true,depthWrite:false,blending:blend});
   const points=new T.Points(geometry,material);points.name=kind+'-plume';points.frustumCulled=false;
   points.onBeforeRender=renderer=>{material.uniforms.pixelScale.value=renderer.getDrawingBufferSize(viewport).y*.5;};anchor.add(points);
   fields.push({kind,points,geometry,seeds:seedParticles(count,random)});
  }
  const halo={tint:{value:new T.Color(spec.coma||spec.color)},radius:{value:1},strength:{value:1},tick:{value:0},seed:{value:random()*tau}};
  const coma=new T.Mesh(disc,new T.ShaderMaterial({vertexShader:comaVertex,fragmentShader:comaFragment,uniforms:halo,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending}));coma.frustumCulled=false;anchor.add(coma);coma.visible=false;for(const field of fields)field.points.visible=false;
  const interstellar=isInterstellar(spec),orbitPoints=[];
  for(let j=0;j<256;j++){
   const sampleTime=interstellar?(spec.periTime||0)+(j/255-.5)*spec.timeScale*16:j*spec.period/256;
   orbitPoints.push(cometPosition(spec,sampleTime));
  }
  const line=new (interstellar?T.Line:T.LineLoop)(new T.BufferGeometry().setFromPoints(orbitPoints),new T.LineBasicMaterial({color:spec.color,transparent:true,opacity:interstellar?.13:.095,depthWrite:false}));
  line.userData.comet=true;line.userData.cometId=spec.id;line.userData.interstellar=interstellar;scene.add(line);lines.push(line);
  const q=interstellar?spec.q:spec.axis*(1-spec.e);
  const item={id:spec.id,name:spec.name,spec,hostId:host.id,comet:true,interstellar,parent:-1,r:spec.r,color:spec.color,focusDistance:Math.max(spec.focusDistance||0,spec.tail*3.2),anchor,xyz:anchor.position,mesh,
   motion:{illustrative:true,period:interstellar?null:spec.period,eccentricity:spec.e,inclination:spec.inc,perihelion:q,aphelion:interstellar?null:spec.axis*(1+spec.e),type:interstellar?'hyperbolic':'elliptic'}};
  mesh.userData.cometId=spec.id;items.push(item);
  entries.push({spec,item,fields,halo,coma,offset:0,particleTime:NaN,mu:host.gravity||cometGravity(spec),history:Array.from({length:49},()=>({p:new T.Vector3(),v:new T.Vector3(),emission:0}))});
 }
 let previous=NaN;
 function updateState(time){
  if(time===previous)return;previous=time;
  for(const entry of entries){
   const {spec,item,halo}=entry,localTime=time-entry.offset;
   cometState(spec,localTime,item.xyz,velocity);
   const activity=cometActivity(spec,host,localTime),heat=Math.sqrt(activity);
   item.activity=activity;item.motion.approaching=item.xyz.dot(velocity)<0;
   item.motion.encounterTime=item.interstellar?(spec.periTime||0)+entry.offset:null;
   item.mesh.rotation.set(localTime*.08,localTime*.13,0);
   halo.radius.value=.40+1.08*heat;halo.strength.value=.03+.92*heat;halo.tick.value=localTime;
  }
 }
 function updateView(time,camera,renderer){
  updateState(time);
  viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(viewProjection,camera.coordinateSystem,camera.reversedDepth);
  const screenHeight=renderer?.getDrawingBufferSize(viewport).y;
  for(const entry of entries){
   const {spec,item,fields,halo,coma,history,mu}=entry,localTime=time-entry.offset;
   const heat=Math.sqrt(item.activity),dustiness=spec.dustiness||1;
   const tailLimit=spec.tail*(.12+.88*heat);
   // Bound both analytic tails, lateral spread and point footprint, including
   // the shader's 1px floor. Keep the coma billboard inside the same sphere.
   const extent=tailLimit*1.12+.4;
   const depth=Math.max(.001,-viewCenter.copy(item.xyz).applyMatrix4(camera.matrixWorldInverse).z+extent);
   const pointPad=screenHeight?Math.SQRT2*Math.max(.527,depth/(screenHeight*camera.projectionMatrix.elements[5])):1;
   bounds.set(item.xyz,Math.max(extent+pointPad,Math.SQRT2*halo.radius.value));
   const visible=frustum.intersectsSphere(bounds);
   coma.visible=visible;
   for(const field of fields)field.points.visible=visible;
   if(!visible||entry.particleTime===localTime)continue;
   entry.particleTime=localTime;
   const dustLife=(spec.dustLife||6.5)*(1+.18*dustiness),ionLife=1.8/Math.sqrt(host.wind||1);
   const memory=Math.max(dustLife,ionLife);
   for(let j=0;j<history.length;j++){
    const sampleTime=localTime-memory*j/(history.length-1),h=history[j];
    cometState(spec,sampleTime,h.p,h.v);h.emission=cometActivity(spec,host,sampleTime);
   }
   for(const field of fields){
    const {kind,geometry,seeds}=field,isDust=kind==='dust',lifetime=isDust?dustLife:ionLife;
    const positions=geometry.attributes.position.array,radii=geometry.attributes.radius.array,opacities=geometry.attributes.opacity.array;
    for(let j=0;j<seeds.length;j++){
     const seed=seeds[j],s=fract(seed.age+localTime/lifetime),age=lifetime*s,historyIndex=age/memory*(history.length-1),lo=Math.min(history.length-2,Math.floor(historyIndex)),mix=historyIndex-lo;
     const a=history[lo],b=history[lo+1];position.lerpVectors(a.p,b.p,mix);velocity.lerpVectors(a.v,b.v,mix);
     const emission=a.emission+(b.emission-a.emission)*mix,birth=localTime-age;
     away.copy(position).normalize();lag.copy(velocity).addScaledVector(away,-velocity.dot(away)).normalize();plane.crossVectors(away,lag).normalize();
     if(isDust){
      // Warm grains remember their release state and are sorted by beta.
      // Small grains spread farther under radiation pressure; large grains
      // remain closer to the orbital trail.
      const eject=(.055+.11*Math.sqrt(seed.beta))*Math.sqrt(Math.max(.02,emission));
      velocity.addScaledVector(away,eject*.18).addScaledVector(lag,eject*seed.cone*Math.cos(seed.angle)).addScaledVector(plane,eject*seed.cone*Math.sin(seed.angle));
      propagateDust(position,velocity,age,mu,seed.beta,6);offset.copy(position).sub(item.xyz);
      shorten(offset,tailLimit);
      const broadening=(.045+.24*s)*heat;
      offset.addScaledVector(lag,broadening*seed.cone*Math.cos(seed.angle)).addScaledVector(plane,broadening*.55*seed.cone*Math.sin(seed.angle));
      radii[j]=(.17+.64*Math.sqrt(s))*seed.size*(.45+.55*heat);
      opacities[j]=(.040+.048*(1-seed.beta/1.2))*dustiness*Math.pow(emission,.58)*smooth(0,.035,s)*Math.pow(1-s,1.35);
     }else{
      // Released plasma is rapidly advected by the stellar wind. Fine
      // streamers are modulated at release, so disturbances travel outward.
      position.addScaledVector(velocity,age).addScaledVector(away,spec.tail*age/ionLife*(.72+.28*heat));offset.copy(position).sub(item.xyz);shorten(offset,tailLimit*1.12);
      const width=(.018+.15*s)*(.6+.4*heat),wave=seed.ray+birth*.55;
      offset.addScaledVector(lag,width*(seed.cone*Math.cos(seed.angle)+.35*s*Math.sin(wave))).addScaledVector(plane,width*(seed.cone*Math.sin(seed.angle)+.3*s*Math.sin(wave*.67+1.3)));
      radii[j]=(.055+.16*Math.sqrt(s))*seed.size;
      opacities[j]=(.054+.023*Math.sin(seed.ray+birth*.29))*Math.pow(emission,.62)*smooth(0,.025,s)*Math.pow(1-s,1.12);
     }
     positions[j*3]=offset.x;positions[j*3+1]=offset.y;positions[j*3+2]=offset.z;
    }
    for(const name of ['position','radius','opacity'])geometry.attributes[name].needsUpdate=true;
   }
  }
 }
 function startEncounter(id,time){
  const entry=entries.find(e=>e.item.id===id&&e.item.interstellar);if(!entry)return false;
  entry.offset=time+(entry.spec.encounterLead||18)-(entry.spec.periTime||0);entry.particleTime=NaN;previous=NaN;updateState(time);return true;
 }
 updateState(0);return {items,lines,updateState,updateView,startEncounter};
}
