import * as T from 'three';
import fallbackAlbedos from './fallback-albedos.json';
import moonCoverage from './moon-coverage.png';
import {installDecodedImage} from './texture-upgrade.js';

const IDLE_DELAY=120,TIMEOUT=14000,MAX_ACTIVE=2;
export function textureStore(renderer,changed){
 const urls=JSON.parse(document.querySelector('#maps').textContent);
 const previews=JSON.parse(document.querySelector('#previews').textContent);
 previews.moonCoverage=moonCoverage;
 const loader=new T.TextureLoader();
 const records=new Map();let active=0,awake=false,timer=0;
 function get(key){
  if(records.has(key))return records.get(key).texture;
  const c=document.createElement('canvas');c.width=4;c.height=2;
  const cx=c.getContext('2d');
  if(fallbackAlbedos[key]){
   const packed=atob(fallbackAlbedos[key]);
   c.width=48;c.height=24;
   const image=cx.createImageData(c.width,c.height);
   for(let i=0;i<c.width*c.height;i++){
    const rgb=packed.charCodeAt(2*i)|(packed.charCodeAt(2*i+1)<<8);
    image.data[i*4]=(rgb>>11)*255/31;
    image.data[i*4+1]=((rgb>>5)&63)*255/63;
    image.data[i*4+2]=(rgb&31)*255/31;
    image.data[i*4+3]=255;
   }
   cx.putImageData(image,0,0);
  }else if(key==='moonCoverage'){
   cx.fillStyle='white';cx.fillRect(0,0,4,2);
  }else if(key==='saturn_ring_alpha'){
   // Keep the ring silhouette useful even when the high-resolution map fails.
   cx.fillStyle='rgba(189,170,142,.56)';cx.fillRect(0,0,4,2);
   cx.clearRect(2,0,1,2);
  }else{
   cx.fillStyle=(key==='galaxy'||key==='field'||key==='earth_nightmap'||key==='earth_clouds'?'#000000':'#776d65');cx.fillRect(0,0,4,2);
  }
  const texture=new T.CanvasTexture(c);
  if(key!=='field'){texture.wrapS=T.RepeatWrapping;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
  const state={key,texture,status:'idle',full:false,retries:0,priority:0,lastFailure:0,grade:'fallback',previewPromise:null};
  records.set(key,state);
  if(key==='moonCoverage')preview(key);
  return texture;
 }
 function preview(key){
  const state=records.get(key);
  if(!state||!previews[key]||state.previewPromise||state.full)return;
  const texture=state.texture;
  state.previewPromise=loader.loadAsync(previews[key]).then(src=>{
   if(!state.full){installDecodedImage(texture,src.image);state.grade='preview';changed(key);}
   // Image retained by `texture`; no extra GPU texture upload is needed.
   src.dispose();
  }).catch(()=>{});
 }
 async function fullAsset(state){
  const abort=new AbortController();let blobUrl='', imageLoader;
  const timer=setTimeout(()=>abort.abort(),TIMEOUT);
  try{
   const response=await fetch(urls[state.key],{signal:abort.signal});
   if(!response.ok)throw new Error('Asset HTTP '+response.status);
   blobUrl=URL.createObjectURL(await response.blob());
   // Keep decode bounded. No late update survives this abort race.
   const image=await new Promise((resolve,reject)=>{
    function cancel(){reject(new Error('Texture decode timeout'));}
    if(abort.signal.aborted){cancel();return;}
    abort.signal.addEventListener('abort',cancel,{once:true});
    imageLoader=loader.load(blobUrl,t=>{abort.signal.removeEventListener('abort',cancel);resolve(t);},undefined,err=>{abort.signal.removeEventListener('abort',cancel);reject(err);});
   });
   installDecodedImage(state.texture,image.image);state.full=true;state.grade='full';state.status='ready';changed(state.key);
  }catch(error){
   state.lastFailure=performance.now();state.status='failed';state.retries++;
   console.warn('Texture enhancement unavailable; keeping '+state.grade,state.key,error?.message||error);changed(state.key);
  }finally{
   clearTimeout(timer);if(blobUrl)URL.revokeObjectURL(blobUrl);imageLoader?.dispose();
   active--;pump();
  }
 }
 function pump(){
  if(!awake)return;
  const next=[...records.values()].filter(s=>s.status==='queued').sort((a,b)=>b.priority-a.priority);
  while(active<MAX_ACTIVE&&next.length){const state=next.shift();state.status='loading';active++;void fullAsset(state);}
 }
 function request(key,priority=0){
  if(!urls[key])return;
  get(key);preview(key);
  const state=records.get(key);
  if(state.status==='failed'&&(state.retries>=2||performance.now()-state.lastFailure<2500))return;
  if(state.status==='idle'||state.status==='failed')state.status='queued';
  state.priority=Math.max(state.priority,priority);
  pump();
 }
 function wake(){if(awake||timer)return;timer=setTimeout(()=>{awake=true;timer=0;pump();},IDLE_DELAY);}
 function quality(key){const state=records.get(key);return {grade:state?.grade||'fallback',status:state?.status||'idle'};}
 function ready(key){get(key);preview(key);return records.get(key).previewPromise||Promise.resolve();}
 return {get,request,wake,quality,ready,preview};
}
