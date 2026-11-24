import * as T from 'three';
import fallbackAlbedos from './fallback-albedos.json';
import moonCoverage from './moon-coverage.png';
import {installDecodedImage} from './texture-upgrade.js';

const IDLE_DELAY=120,STALL_TIMEOUT=45000,MAX_ACTIVE=2;
export function textureStore(renderer,changed){
 const urls=JSON.parse(document.querySelector('#maps').textContent);
 const previews=JSON.parse(document.querySelector('#previews').textContent);
 previews.moonCoverage=moonCoverage;
 const loader=new T.TextureLoader();
 const records=new Map();let active=0,awake=false,timer=0;
 let focusKey=null,nearKey=null,detailKey=null;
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
 const companions={earth_daymap:['earth_clouds','earth_nightmap'],saturn:['saturn_ring_alpha']};
 function wanted(state){
  return state.parent?state.key===detailKey:state.key===focusKey||state.key===nearKey||companions[focusKey]?.includes(state.key)||companions[nearKey]?.includes(state.key);
 }
 function queueRetry(state){
  if(!wanted(state)||state.retryTimer||state.retries>3)return;
  state.retryTimer=setTimeout(()=>{
   state.retryTimer=0;
   if(wanted(state)&&state.status==='failed'){state.status='queued';pump();}
  },[0,1100,3600,9000][state.retries]);
 }
 async function fullAsset(state){
  const abort=new AbortController();state.abort=abort;
  let timer=0,objectUrl='';
  const progress=()=>{clearTimeout(timer);timer=setTimeout(()=>abort.abort(),STALL_TIMEOUT);};
  try{
   progress();
   const response=await fetch(urls[state.key],{signal:abort.signal});
   if(!response.ok)throw Error('Asset HTTP '+response.status);
   // Restart the watchdog on every chunk. Large, progressing transfers retain
   // their place even on a slow link.
   let blob;
   if(response.body){
    const reader=response.body.getReader(),chunks=[];
    try{for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);progress();}}
    finally{reader.releaseLock();}
    blob=new Blob(chunks,{type:response.headers.get('Content-Type')||'image/webp'});
   }else blob=await response.blob();
   progress();objectUrl=URL.createObjectURL(blob);
   const image=new Image();image.src=objectUrl;
   await Promise.race([image.decode(),new Promise((_,reject)=>{
    abort.signal.onabort=()=>reject(Error('Texture decode interrupted'));
   })]);
   if(abort.signal.aborted)throw Error('Image request interrupted');
   const base=state.parent||state;
   if(state.parent&&!wanted(state)){state.status='idle';return;}
   installDecodedImage(base.texture,image);
   state.status='ready';state.retries=0;
   if(!state.parent){state.full=true;state.baseImage=image;}
   base.grade=state.parent?'close':'full';changed(base.key);
   if(!state.parent&&detailKey===state.key+'_close')request(detailKey,95);
  }catch(error){
   if(state.parent&&!wanted(state)){state.status='idle';return;}
   state.status='failed';state.retries++;
   console.warn('Texture enhancement unavailable',state.key,error.message);queueRetry(state);changed(state.parent?.key||state.key);
  }finally{
   clearTimeout(timer);abort.signal.onabort=null;if(objectUrl)URL.revokeObjectURL(objectUrl);
   state.abort=null;active--;pump();
  }
 }
 function pump(){
  if(!awake)return;
  const rank=s=>s.priority+(s.key===focusKey?200:0)+(s.key===nearKey?100:0);
  const next=[...records.values()].filter(s=>s.status==='queued').sort((a,b)=>rank(b)-rank(a));
  while(active<MAX_ACTIVE&&next.length){const state=next.shift();state.status='loading';active++;void fullAsset(state);}
 }
 function request(key,priority=0){
  if(!urls[key])return;
  if(!records.has(key))get(key);
  const state=records.get(key);
  if(!state.parent)preview(key);
  if(state.status==='failed'){queueRetry(state);return;}
  if(state.status==='idle')state.status='queued';
  state.priority=Math.max(state.priority||0,priority);pump();
 }
 function select(key){
  if(key===focusKey)return;
  focusKey=key;approach(null,0);
  for(const name of [key,...(companions[key]||[])]){
   const state=records.get(name);if(state?.status==='failed'){clearTimeout(state.retryTimer);state.retryTimer=0;state.retries=0;state.status='idle';}
  }
 }
 function approach(key,diameter){
  nearKey=key;
  if(key){request(key,91);for(const name of companions[key]||[])request(name,name==='earth_clouds'?105:77);}
  const next=key&&diameter>=(detailKey===key+'_close'?440:560)&&
   urls[key+'_close']&&renderer.capabilities.maxTextureSize>=4096?key+'_close':null;
  if(next===detailKey)return;
  const old=records.get(detailKey);detailKey=next;
  if(old){
   clearTimeout(old.retryTimer);old.retryTimer=0;old.retries=0;
   if(old.status==='ready'){
    installDecodedImage(old.parent.texture,old.parent.baseImage);
    old.parent.grade='full';changed(old.parent.key);
   }
   if(old.status==='loading')old.abort?.abort();
   else old.status='idle';
  }
  if(!next)return;
  const parent=records.get(key);
  if(!records.has(next))records.set(next,{key:next,parent,status:'idle',priority:95,retries:0});
  if(parent.full)request(next,95);
 }
 window.addEventListener('online',()=>{
  for(const s of records.values())if(wanted(s)&&s.status==='failed'){
   clearTimeout(s.retryTimer);s.retryTimer=0;s.retries=0;s.status='queued';
  }
  pump();
 });
 function wake(){if(awake||timer)return;timer=setTimeout(()=>{awake=true;timer=0;pump();},IDLE_DELAY);}
 function quality(key){
  const base=records.get(key),close=records.get(detailKey);
  const layers=(companions[key]||[]).map(name=>records.get(name));
  const failedLayer=layers.find(s=>s?.status==='failed'||s?.retryTimer);
  const attempt=base?.status==='failed'?base:failedLayer||(close?.parent===base&&base?.full?close:base);
  return {grade:base?.grade||'fallback',status:attempt?.status||'idle',
   retrying:Boolean(attempt?.retries&&(attempt.retryTimer||attempt.status==='loading'||attempt.status==='queued')),
   failedKey:attempt?.status==='failed'?attempt.key:null};
 }
 function retry(key){
  const state=records.get(quality(key).failedKey);
  if(!state)return;
  clearTimeout(state.retryTimer);state.retryTimer=0;state.retries=0;
  state.status='queued';changed(key);pump();
 }
 function ready(key){get(key);preview(key);return records.get(key).previewPromise||Promise.resolve();}
 return {get,request,wake,quality,ready,preview,select,approach,retry};
}
