import * as T from 'three';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {book,galaxy,coords,home} from './catalog.js';
const choices=[...book.values()].filter(s=>s!==galaxy);
export function landmarks(){
 const scene=new T.Scene(),localStars=new T.BufferGeometry();
 // Load the secondary star catalogue after the first rendered sky. The local
 // panorama and scene are already visible. Work in slices during navigation.
 const later=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:160}):setTimeout(fn,0);
 function loadNeighbors(onReady){
  later(()=>{
   const packed=atob(NEIGHBOR_DATA),bytes=new Uint8Array(packed.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=packed.charCodeAt(i);
   const planes=gunzipSync(bytes),count=planes.length/20;
   const values=new Float32Array(count*5),previous=new Int32Array(5),point=new T.Vector3();
   let i=0;
   function fill(){
    const end=Math.min(i+3072,count);
    for(;i<end;i++){
     for(let col=0;col<5;col++){
      const k=4*col*count+i;
      previous[col]+=planes[k]|planes[k+count]<<8|planes[k+2*count]<<16|planes[k+3*count]<<24;
     }
     coords(previous[0]/10000,previous[1]/10000,previous[2]/100,point).sub(home);
     const k=i*5;values[k]=point.x;values[k+1]=point.y;values[k+2]=point.z;
     values[k+3]=previous[3]/100;values[k+4]=previous[4]/100;
    }
    if(i<count){later(fill);return;}
    const buffer=new T.InterleavedBuffer(values,5);
    localStars.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
    localStars.setAttribute('magnitude',new T.InterleavedBufferAttribute(buffer,1,3));
    localStars.setAttribute('spectral',new T.InterleavedBufferAttribute(buffer,1,4));
    nearby.visible=true;onReady();
   }
   fill();
  });
 }
 const light=new T.ShaderMaterial({uniforms:{eye:{value:new T.Vector3()},dpr:{value:1}},vertexShader:`uniform vec3 eye;uniform float dpr;attribute float spectral,magnitude;varying vec3 hue;varying float alpha;void main(){vec3 v=mat3(viewMatrix)*(position-eye);float pc=max(.05,length(v)*1000.);float app=magnitude+5.*log(pc*.1)/log(10.);alpha=clamp((8.2-app)/5.,0.,1.);hue=mix(vec3(.61,.77,1.),vec3(1.,.77,.53),smoothstep(-.12,1.75,spectral));gl_PointSize=dpr*clamp(2.+(5.4-app)*.44,1.,12.);gl_Position=projectionMatrix*vec4(normalize(v)*.5,1.);}`,fragmentShader:`varying vec3 hue;varying float alpha;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(hue,alpha*exp(-r*r*4.0));}`,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending});
 const nearby=new T.Points(localStars,light);nearby.visible=false;nearby.frustumCulled=false;nearby.renderOrder=1;scene.add(nearby);
 const hostPositions=[],hostMagnitudes=[],hostSpectra=[],hosts=[];
 for(const site of choices){if(!site.planets?.length&&site!==book.get('sol'))continue;const row=site.planets?.[0],radius=row?.st_rad||1,temp=row?.st_teff||5772,luminous=Math.max(.00001,radius**2*(temp/5772)**4);hosts.push(site);hostPositions.push(0,0,0);hostMagnitudes.push(4.83-2.5*Math.log10(luminous));hostSpectra.push(temp<4300?1.4:temp>7500?0:.58);}
 const hostGeometry=new T.BufferGeometry();hostGeometry.setAttribute('position',new T.Float32BufferAttribute(hostPositions,3));hostGeometry.setAttribute('magnitude',new T.Float32BufferAttribute(hostMagnitudes,1));hostGeometry.setAttribute('spectral',new T.Float32BufferAttribute(hostSpectra,1));const physicalLight=light.clone();physicalLight.uniforms.eye.value.set(0,0,0);const hostLight=new T.Points(hostGeometry,physicalLight);hostLight.frustumCulled=false;hostLight.renderOrder=1;scene.add(hostLight);const plane=new T.Vector3(),solarOrigin=new T.Vector3(8.2,.021,0);
 function nearest(cam,rect,x,y){let closest=null,small=27;for(const site of choices){plane.copy(site.pos).project(cam);if(Math.abs(plane.z)>1)continue;const d=Math.hypot((plane.x+1)*rect.width*.5-(x-rect.left),(1-plane.y)*rect.height*.5-(y-rect.top));if(d<small){closest=site;small=d;}}return closest;}
 function update(cam,ratio){light.uniforms.eye.value.copy(cam.position).sub(solarOrigin);light.uniforms.dpr.value=ratio;physicalLight.uniforms.dpr.value=ratio;const points=hostGeometry.attributes.position;hosts.forEach((host,i)=>{const v=host.pos;points.setXYZ(i,v.x-cam.position.x,v.y-cam.position.y,v.z-cam.position.z);});points.needsUpdate=true;}
 return {scene,nearest,update,loadNeighbors};
}
