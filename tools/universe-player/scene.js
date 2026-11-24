import * as T from 'three';
import {bodies,deg,tau,orbit,rng} from './system.js';
import {makeComets} from './comets.js';
import {cometPopulation} from './comet-populations.js';
import {addStellarAtmosphere,photosphereGLSL} from './stellar-fx.js';
const vertex=`varying vec3 wp,wn,obj;varying vec2 coord;void main(){coord=uv;obj=position;vec4 world=modelMatrix*vec4(position,1.);wp=world.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*world;}`;
const surface=`uniform sampler2D albedo,night,cloud,ringMap;uniform float kind,tick,rad;uniform vec3 center,pole,mate;varying vec3 wp,wn,obj;varying vec2 coord;`+photosphereGLSL+`
void main(){vec3 n=normalize(wn),sun=normalize(-wp),eye=normalize(cameraPosition-wp);float lit=dot(n,sun);vec3 tex=texture2D(albedo,coord).rgb;
if(kind<.5){float facing=max(0.,dot(n,eye)),textureTone=dot(tex,vec3(.49,.44,.07));gl_FragColor=vec4(solarPhotosphere(normalize(obj),tick,facing,textureTone),1.);return;}
if(kind==7.||kind==8.){
 vec3 p=normalize(obj);float lat=p.y;
 float warp=.012*sin(4.*p.x+2.*p.z)+.008*cos(6.*p.z-3.*p.x);
 float belt=sin((lat+warp)*(kind==7.?16.:23.));
 float cloud=smoothstep(.65,.96,cos(5.*p.z+7.*p.x+2.*lat))*exp(-52.*pow(lat-(kind==7.?.47:-.35),2.));
 tex*=1.+(kind==7.?.047:.071)*belt;
 tex+=vec3(.055,.068,.071)*cloud;
 }
 float shade=.125+.94*pow(max(0.,lit),.59);float rim=pow(1.-max(0.,dot(n,eye)),3.7);vec3 color=tex*shade;
if(kind>2.5&&kind<3.5){vec2 cu=coord+vec2(tick*.00072,0.);float clouds=texture2D(cloud,cu).r;float shadow=texture2D(cloud,cu+vec2(.002,.001)).r;float cities=1.-smoothstep(-.20,.045,lit);vec3 lights=texture2D(night,coord).rgb;float lamps=max(0.,max(lights.r,lights.g)-.09);color=tex*(.125+1.06*pow(max(.0,lit),.48))*(1.-.31*shadow);color+=vec3(1.,.65,.30)*pow(lamps,1.05)*cities*1.80*(1.-.45*clouds);color=mix(color,vec3(.96,.97,1.)*(.06+1.04*pow(max(.0,lit+.065),.51)),clamp(pow(clouds,.88)*1.06,0.,.97));float gloss=pow(max(0.,dot(n,normalize(eye+sun))),70.)*smoothstep(.015,.12,tex.b-tex.r);color+=vec3(.8,.85,1.)*gloss*(1.-clouds)*.53;float twilight=exp(-abs(lit+.009)*14.);color+=vec3(.88,.27,.065)*twilight*rim*.95+vec3(.08,.38,1.)*rim*(.18+1.35*smoothstep(-.38,.24,lit));}
if(kind>5.5&&kind<6.5){float den=dot(sun,pole);if(abs(den)>.001){float hit=dot(center-wp,pole)/den;if(hit>0.){float r=length(wp+hit*sun-center)/rad;float st=(r-1.16)/(2.33-1.16);if(st>0.&&st<1.)color*=1.-.58*texture2D(ringMap,vec2(st,.5)).a;}}}
if(kind==3.||kind==9.){vec3 v=mate-wp;float linear=dot(v,sun);float radius=kind==3.?.237:.87;if(linear>0.)color*=mix(.24,1.,smoothstep(radius*.79,radius*1.07,length(v-linear*sun)));}
if(kind==2.||kind==7.||kind==8.)color+=tex*rim*.18*smoothstep(-.22,.55,lit);
gl_FragColor=vec4(color,1.);}`;
const air=`varying vec3 wp,wn,obj;varying vec2 coord;void main(){vec3 nor=normalize(wn);float face=abs(dot(nor,normalize(cameraPosition-wp)));float lit=dot(nor,normalize(-wp));float alpha=exp(-face*9.)*(.12+.88*smoothstep(-.3,.30,lit));vec3 color=mix(vec3(.82,.32,.16),vec3(.12,.51,1.),smoothstep(-.31,.08,lit));gl_FragColor=vec4(color,alpha*.82);}`;
const rings=`uniform sampler2D ringMap;uniform vec3 center;uniform float rad;varying vec3 wp,wn,obj;varying vec2 coord;void main(){float radius=length(wp-center)/rad;float across=(radius-1.16)/1.17;vec4 bands=texture2D(ringMap,vec2(across,.5));vec3 light=normalize(-wp),v=center-wp;float forward=dot(v,light);float impact=length(v-light*forward)/rad;float shade=forward>0.?mix(.09,1.,smoothstep(.94,1.04,impact)):1.;float trans=.66+.34*abs(dot(light,normalize(wn)));gl_FragColor=vec4(bands.rgb*shade*trans*1.24,bands.a*.98);}`;
function mat(frag,uniforms={},extra={}){return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,uniforms,...extra});}
const uni=value=>({value});
export function initScene(renderer,scene,assets){
 const tex=new Proxy({}, {get(_target,key){return assets.get(key);}});
 const sphere=new T.SphereGeometry(1,112,72),objects=bodies.map((body,index)=>{const anchor=new T.Group(),tilt=new T.Group();scene.add(anchor);anchor.add(tilt);tilt.rotation.z=body.tilt*deg;
 const center=anchor.position,pole=new T.Vector3(-Math.sin(tilt.rotation.z),Math.cos(tilt.rotation.z),0);
 const uniforms={albedo:uni(tex[body.map]),night:uni(tex.earth_nightmap),cloud:uni(tex.earth_clouds),ringMap:uni(tex.saturn_ring_alpha),kind:uni(index),tick:uni(0),rad:uni(body.radius),center:uni(center),pole:uni(pole),mate:uni(new T.Vector3())};
 const globe=new T.Mesh(sphere,mat(surface,uniforms));globe.scale.setScalar(body.radius);globe.userData.index=index;const spinFrame=index===0?new T.Group():tilt;if(index===0)tilt.add(spinFrame);spinFrame.add(globe);
 if(index===6){const geo=new T.RingGeometry(1.16*body.radius,2.33*body.radius,256,2);geo.rotateX(-Math.PI/2);const ring=new T.Mesh(geo,mat(rings,uniforms,{side:T.DoubleSide,transparent:true,depthWrite:false}));ring.userData.index=index;tilt.add(ring);}
 if(index===3){const shell=new T.Mesh(sphere,mat(air,{}, {side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));shell.scale.setScalar(body.radius*1.022);tilt.add(shell);globe.userData.airShell=shell;}
 return {anchor,globe,uniforms,spinFrame};});
 objects[3].uniforms.mate.value=objects[9].anchor.position;objects[9].uniforms.mate.value=objects[3].anchor.position;
 const solarClock=addStellarAtmosphere(objects[0].spinFrame,bodies[0].radius,'#fff1d5',1092,1.,{solar:true});
 objects[0].uniforms.tick=solarClock;
 const panorama=new T.Mesh(new T.SphereGeometry(750,48,28),mat(`uniform sampler2D image;varying vec2 coord;void main(){vec3 tex=texture2D(image,coord).rgb;gl_FragColor=vec4(pow(tex,vec3(1.65))*vec3(.42,.46,.58)+vec3(.006,.009,.017),1.);}`,{image:uni(tex.galaxy)},{side:T.BackSide,depthWrite:false}));panorama.rotation.z=.54;panorama.rotation.y=1.5;panorama.renderOrder=-3;scene.add(panorama);
 const random=rng(12848),stars=[],colors=[],sizes=[];
 for(let index=0;index<9000;index++){const lat=Math.asin(random()*2-1),lon=random()*tau;stars.push(500*Math.cos(lat)*Math.cos(lon),500*Math.sin(lat),500*Math.cos(lat)*Math.sin(lon));const tint=new T.Color().setRGB(.78+.22*random(),.76+.24*random(),.81+.19*random());colors.push(tint.r,tint.g,tint.b);sizes.push(.52+2.65*random()**7);}
 const skyGeo=new T.BufferGeometry();skyGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));skyGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));skyGeo.setAttribute('diam',new T.Float32BufferAttribute(sizes,1));
 const skyMat=new T.ShaderMaterial({uniforms:{dpr:uni(1)},vertexShader:`attribute vec3 color;attribute float diam;uniform float dpr;varying vec3 tint;varying float strength;void main(){vec3 pos=mat3(viewMatrix)*position;gl_Position=projectionMatrix*vec4(pos,1.);gl_PointSize=max(1.,diam*dpr*1.42);tint=color;strength=.34+.22*diam;}`,fragmentShader:`varying vec3 tint;varying float strength;void main(){float rr=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint,strength*exp(-rr*rr*4.8)*(1.-smoothstep(.83,1.,rr)));}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});const sky=new T.Points(skyGeo,skyMat);sky.frustumCulled=false;sky.renderOrder=-2;scene.add(sky);
 const paths=[];for(const body of bodies.slice(1,9)){const pts=Array.from({length:384},(_,i)=>orbit(body,i*tau/384));const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x889aaa,transparent:true,opacity:.23,depthWrite:false}));scene.add(line);paths.push(line);}
 const rocks=[],tones=[];for(let i=0;i<7800;i++){const a=random()*tau,r=22.6+5.8*(random()+random()+random())/3,h=(random()+random()-1)*.57;rocks.push(r*Math.cos(a),h+.14*Math.sin(a),r*Math.sin(a));const shade=.18+.52*random()**5;tones.push(shade,shade*.88,shade*.77);}
 const beltGeo=new T.BufferGeometry();beltGeo.setAttribute('position',new T.Float32BufferAttribute(rocks,3));beltGeo.setAttribute('color',new T.Float32BufferAttribute(tones,3));const belt=new T.Points(beltGeo,new T.PointsMaterial({vertexColors:true,size:.064,transparent:true,opacity:.60,depthWrite:false}));scene.add(belt);
 const comets=makeComets(scene,cometPopulation({id:'sol',name:'太阳系'}));
 return {objects,paths,belt,skyMat,panorama,sky,tex,comets};
}
