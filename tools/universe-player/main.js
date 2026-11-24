import * as T from 'three';
import {fitGlobes} from './globe-lod.js';
import {initScene} from './scene.js';
import {makeGalaxy} from './galaxy.js';
import {makeEnvironment,solarEnv} from './environments.js';
import {flightPose} from './flight.js';
import {landmarks} from './landmarks.js';
import {book,galaxy,sol,nucleus,home} from './catalog.js';
import {interfaceUI} from './navigation.js';
import {COMET_HOST_IDS,cometPopulation} from './comet-populations.js';
import {bodies} from './system.js';
import {moons} from './catalog.js';
import {textureStore} from './assets.js';
import {renderQuality, frameDue} from './render-quality.js';
import {initLanguage,isEnglish,onLanguageChange,t} from './locale.js';
const canvas=document.querySelector('canvas'),pause=document.querySelector('#pause'),pref=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},alog=(a,b,k)=>Math.exp(mix(Math.log(a),Math.log(b),k)),angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
initLanguage();
function paintStaticLanguage(){
 document.title=t('页面标题');
 document.querySelector('meta[name=description]')?.setAttribute('content',t('页面描述'));
 for(const [selector,key] of [
  ['canvas','交互式银河系。点选天体跟随，拖动环绕，滚轮或双指缩放，数字一至八选行星，空格暂停，Home 返回银河全景。'],
  ['#imageAttribution','当前图像来源'],['.dock','选择天体'],['.actions','观察控制'],['#home','返回银河全景'],
 ])document.querySelector(selector)?.setAttribute('aria-label',t(key));
 const fallback=document.querySelector('#recovery button');
 if(fallback)fallback.textContent=t('重新加载');
 if(pause.getAttribute('aria-pressed')===null)pause.setAttribute('aria-label',t('暂停'));
}
paintStaticLanguage();onLanguageChange(paintStaticLanguage);
const imageNotes=document.querySelector('#imageAttribution');
const sourcesLink=document.querySelector('#sourcesLink');
let sourceSection='observation-sources';
function updateSourcesLink(){
 const lang=isEnglish()?'en':'zh';
 const name=isEnglish()?'Image sources':'素材来源';
 sourcesLink.href='/third-party-notices?lang='+lang+'#'+sourceSection;
 sourcesLink.title=name;sourcesLink.setAttribute('aria-label',name);
}
updateSourcesLink();onLanguageChange(updateSourcesLink);
const plateNotes=Object.fromEntries(JSON.parse(document.querySelector('#plateSources').textContent).map(([id,title,url,credit])=>[id,[credit,url,title]]));
let creditStamp='',currentCreditKeys=[],recoveryKey='无法启动三维画面。';
function showImageNotes(keys){
 currentCreditKeys=keys;const ids=[...new Set(keys)];const stamp=(isEnglish()?'en|':'zh|')+ids.join('|');
 if(creditStamp===stamp)return;
 creditStamp=stamp;imageNotes.replaceChildren();
 for(const key of ids){
  const source=plateNotes[key];if(!source)continue;
  const [text,url,title]=source, row=document.createElement('div'), a=document.createElement('a');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;
  if(title)row.append(document.createTextNode(t(title)+(plateNotes[key]?' · '+t('已转为 WebP 与空间重投影'):'')+(isEnglish()?': ':'：')));row.append(a);imageNotes.append(row);
 }
 imageNotes.hidden=!imageNotes.childElementCount;
}
const paintRecovery=()=>{document.querySelector('[data-recovery-message]').textContent=t(recoveryKey);};
paintRecovery();onLanguageChange(()=>{showImageNotes(currentCreditKeys);paintRecovery();});
const zero=new T.Vector3(),tmp=new T.Vector3(),eye=new T.Vector3(),nodePoint=new T.Vector3(),direction=(az,el)=>eye.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
function fail(err){console.error(err);showImageNotes([]);const recovery=document.querySelector('#recovery');recoveryKey=/WebGL|context lost|shader/i.test(String(err))?'无法启动三维画面，请确认浏览器支持 WebGL。':'三维场景启动失败。';paintRecovery();recovery.hidden=false;canvas.hidden=true;document.querySelector('.dock').hidden=true;document.querySelector('.actions').hidden=true;document.querySelector('#home').disabled=true;}
const embedded=window.parent!==window;
function parsedScene(hashValue){
 if(typeof hashValue!=='string'||hashValue.length>512)return null;
 if(hashValue==='')return {info:galaxy,target:''};
 if(!/^#[^#\u0000-\u0020\\]+$/.test(hashValue))return null;
 const parts=hashValue.slice(1).split('/');
 if(parts.length>2)return null;
 try{
  const key=decodeURIComponent(parts[0]),target=decodeURIComponent(parts[1]||'');
  if(/[\u0000-\u001f\u007f]/.test(key+target))return null;
  const info=book.get(key);return info?{info,target}:null;
 }catch{return null;}
}
function parentSceneHash(){
 if(!embedded)return null;
 try{
  if(window.parent.location.origin!==location.origin||window.parent.location.pathname!=='/Universe'||window.frameElement?.dataset.universeHost!=='true')return null;
  const raw=window.parent.location.hash;
  const hash=raw.startsWith('#/')?'#'+raw.slice(2):raw;
  if(!hash||raw.length>512||!parsedScene(hash))return '';
  for(const encoded of hash.slice(1).split('/')){
   const id=decodeURIComponent(encoded);
   if(!id||id==='.'||id==='..'||/[\u0000-\u001f\u007f-\u009f\/\\?#]/.test(id))return '';
  }
  return hash;
 }catch{return null;}
}
async function start(){
 if(embedded)document.documentElement.dataset.universeRoute='loading';
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});renderer.autoClear=false;renderer.setClearColor(0x02050a);renderer.debug.onShaderError=(gl,prog,vs,fs)=>fail([gl.getProgramInfoLog(prog),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '));
 const localCam=new T.PerspectiveCamera(42,1,.006,4000),galCam=new T.PerspectiveCamera(42,1,.00001,500),skyCam=new T.PerspectiveCamera(42,1,.1,1200);
 let booted=false;
 const assets=textureStore(renderer,key=>{if(booted){if(plateNotes[key])for(const e of cache.values())if(e.info.plate===key)e.setPlate?.(assets.get(key));dirty=true;assetStatus();schedule();}});
 // The hero initially approaches Earth (or the deep-linked body). Give only
 // its real inline preview a bounded head start, not a global texture gate.
 const initialHash=location.hash||parentSceneHash();
 const initial=initialHash&&parsedScene(initialHash);
 const target=initial?.info===sol?initial.target:'';
 const targetMap=bodies.find(x=>x.name===target)?.map||moons.find(x=>x[0]===target)?.[1];
 const initialPlate=initial?.info?.plate;
 const initialMaps=initialPlate?[initialPlate,'galaxy','field']:targetMap?[targetMap]:initial&&initial.info!==sol?['galaxy','field']:['earth_daymap','earth_nightmap','earth_clouds'];
 await Promise.race([Promise.all(initialMaps.map(key=>assets.ready(key))),new Promise(resolve=>setTimeout(resolve,450))]);
 const local=new T.Scene(),distant=new T.Scene(),parts=initScene(renderer,local,assets);
 let mw;distant.add(parts.sky,parts.panorama);
 const solar=solarEnv(sol,local,parts),cache=new Map([[sol.id,solar]]);
 const surfaceKey=i=>bodies[i]?.map||solar.items[i]?.surfaceMap;
 function assetStatus(){
  const output=document.querySelector('#assetStatus');
  if(!output)return;
  const key=here===sol?surfaceKey(idx):here?.plate;
  const info=key&&assets.quality(key);
  const previousMessage=t(info?.grade==='fallback'?(info.status==='failed'?'贴图暂时无法加载':'正在加载贴图'):info?.grade==='preview'&&info.status==='failed'?'高清贴图暂时不可用，正在使用预览纹理':'');
  const message=info?.retrying?t('正在重试高清贴图'):info?.failedKey&&(info.grade==='full'||info.grade==='close')?t('部分高清图层暂未加载'):previousMessage;
  const label=output.querySelector('span'),button=output.querySelector('button');
  if(label.textContent!==message)label.textContent=message;
  button.hidden=!info?.failedKey||info.retrying;
  if(!button.hidden){button.textContent=t('重试');button.onclick=()=>assets.retry(key);}
  output.hidden=!message;
 }
 const solarPriorities=(index)=>{const entry=solar.items[index];const map=surfaceKey(index);const parent=entry?.parent;const primary=map||'earth_daymap';assets.request(primary,90);if(parent>=0&&bodies[parent])assets.request(bodies[parent].map,85);if(primary==='earth_daymap'||parent===3||index<0){assets.request('earth_daymap',90);assets.request('earth_clouds',105);assets.request('earth_nightmap',72);}if(primary==='saturn'||parent===6||index<0)assets.request('saturn_ring_alpha',77);if(index<=0)assets.request('sun',76);if(index<0)assets.request('moon',70);};
 function env(info){if(info===galaxy)return null;if(!cache.has(info.id)){const x=makeEnvironment(info,info.cat==='nebula'?assets.get(info.plate):null);cache.set(info.id,x);}return cache.get(info.id);}
 let here=sol,idx=-1,paused=pref.matches,time=0,intro=pref.matches?-1:0,trip=null,raf=0,old=0,dirty=true,mouse=null,dpr=1,parents=[],nearSite=sol,manual=false;
 const view={p:home.clone(),d:3*sol.unit,az:.2,el:.2},wanted={d:view.d,az:view.az,el:view.el};let ui,sight=null,lockOffset=new T.Vector3(),rootAnchor=new T.Vector3(),rootDistance=1,manualStartD=0;const marks=landmarks();
 function span(info){return env(info)?.span||15;}
 function wide(info){return span(info)*(info===galaxy?2.94:info.cat==='nebula'?2.10:2.86)*Math.max(1,1.24/galCam.aspect)*info.unit;}
 function frameOf(info,i){const e=env(info),it=e?.items[i];return it?it.xyz.clone().multiplyScalar(info.unit).add(info.pos):info.pos.clone();}
 function distance(info,i){const it=env(info)?.items[i];if(!it)return wide(info);let n=it.focusDistance||it.r*(info===nucleus&&i===0?11.0:info.family==='binaryBH'&&i===0?11:info===sol&&i===6?7.4:3.75);if(info.cat==='compact'&&i===0&&!info.planets?.length)n*=1.6;return n*Math.max(1,(it.comet?1:.82)/galCam.aspect)*info.unit;}
 function orientation(info,i){const it=env(info)?.items[i];if(info===galaxy)return [.44,.96];if(info===nucleus&&i===0)return [.52,.22];if(info.cat==='nebula')return [.02,.02];if(it?.comet)return [Math.atan2(-it.xyz.x,-it.xyz.z)+1.12,.52];if(it&&((info===sol&&i!==0)||it.row)){
 const daylight=Math.atan2(-it.xyz.x,-it.xyz.z),radius=distance(info,i)/info.unit;
 const heights=[info===sol&&i===6?.29:.20,.62,-.52,.91];
 let best,clearance=-Infinity;
 // The compressed demonstration orbits can put a neighbour in front of the
 // selected body. Choose a clear sunward sightline only when acquiring a target.
 for(const el of heights)for(const offset of [.72,-.72,1.12,-1.12,.28,-.28]){
  const az=daylight+offset,axis=direction(az,el);
  let margin=Infinity;
  for(const other of env(info).items){
   if(other===it||other.comet)continue;
   const delta=tmp.copy(other.xyz).sub(it.xyz),depth=delta.dot(axis);
   if(depth<=0||depth>radius+other.r)continue;
   const separation=Math.sqrt(Math.max(0,delta.lengthSq()-depth*depth));
   margin=Math.min(margin,separation-other.r-it.r*Math.max(0,1-depth/radius));
  }
  if(margin>=0)return [az,el];
  if(margin>clearance){clearance=margin;best=[az,el];}
 }
 return best;
 }if(info.cat==='compact')return [.49,.21];return [.52,.54];}
 function refresh(){
  const map=here===sol?surfaceKey(idx):null;
  if(here!==sol)assets.approach(null,0);
  assets.select(here===sol?(intro>=0?'earth_daymap':map):here.plate||null);
  sourceSection=here.plate||((idx>=bodies.length&&map)?map:(map?'textures-license':'observation-sources'));
  updateSourcesLink();
  ui.sync(here,idx,env(here));assets.ready('galaxy');if(here===galaxy){assets.request('galaxy',12);assets.request('field',95);}if(here===sol)solarPriorities(intro>=0?3:idx);if(here.plate)assets.request(here.plate,100);assetStatus();dirty=true;}
 function publishRoute(info,index=-1,replace=false){
  if(!embedded)return;
  const item=env(info)?.items[index],tail=item?'/'+encodeURIComponent(item.id||item.name):'';
  const hashValue='#'+encodeURIComponent(info.id)+tail;
  if(hashValue.length>512||location.hash===hashValue)return;
  history.replaceState(history.state,'',hashValue);
  window.parent.postMessage({type:'universe:route',hash:hashValue,replace},location.origin);
 }
 function animate(info,i=-1,quiet=false){
 const origin=view.p.clone(),d0=view.d,az0=view.az,el0=view.el,before=trip?(trip.k<.45?trip.before:here):here;
 lockOffset.set(0,0,0);sight=null;if(info!==galaxy)nearSite=info;const e=env(info);if(e)e.updates.forEach(fn=>fn(time,localCam));here=info;idx=i;intro=-1;manual=false;const finish=frameOf(info,i),length=origin.distanceTo(finish);const [az,el]=orientation(info,i);const d1=distance(info,i);Object.assign(wanted,{d:d1,az:angle(az0,az,1),el});trip={origin,d0,az0,el0,before,k:0,duration:pref.matches?0:clamp(1.2+.26*Math.abs(Math.log10(d1/d0))+.18*Math.log10(1+length/Math.min(d0,d1)),1.25,5.9),peak:Math.max(d0,d1,length*1.35),cross:before!==info};
 if(pref.matches){trip=null;view.p.copy(finish);Object.assign(view,{d:d1,az:wanted.az,el});}
 refresh();if(!quiet){ui.announce(i>=0?e.items[i].name:info.name);publishRoute(info,i);}schedule();}
 function go(info){if(info===galaxy){parents=[];nearSite=nucleus;rootAnchor.set(0,0,0);}else if(here!==info){if(here!==galaxy&&(here.cat==='cluster'||here.cat==='nebula')&&(here.inside||[]).some(v=>v[1]==='@'+info.id))parents.push(here);else parents=[];}animate(info);}
 function focus(i){const it=env(here)?.items[i];if(!it)return;if(it.link){go(it.link);return;}animate(here,i);}
 function back(){if(ui.menuOpen()){ui.clear();return;}const it=env(here)?.items[idx];if(it){animate(here,it.parent>=0?it.parent:-1);return;}const previous=parents.pop();animate(previous||galaxy);}
 const cometDirectory=COMET_HOST_IDS.map(id=>book.get(id)).filter(Boolean).map(info=>({hostId:info.id,hostName:info.name,items:cometPopulation(info).specs.map(spec=>({id:spec.id,name:spec.name,color:spec.color,interstellar:spec.kind==='interstellar'}))}));
 function visitComet(hostId,id){
  const host=book.get(hostId);if(!host)return;
  const e=env(host),i=e.items.findIndex(it=>it.comet&&it.id===id);if(i<0)return;
  if(e.items[i].interstellar)e.comets.startEncounter(id,time);
  parents=[];animate(host,i);
 }
 ui=interfaceUI({goto:go,back,focus,comets:()=>cometDirectory,gotoComet:visitComet});const stat=()=>{pause.setAttribute('aria-label',t(paused?'继续':'暂停'));pause.setAttribute('aria-pressed',String(paused));pause.querySelector('path').setAttribute('d',paused?'M8 5l10 7-10 7z':'M9 5v14M15 5v14');};
 onLanguageChange(()=>{stat();assetStatus();});
 function toggle(){paused=!paused;stat();dirty=true;schedule();}pause.onclick=toggle;
 function controls(da,de,factor){const wasIntro=intro>=0;
 // A wheel/pinch immediately after choosing a body acts on that body. Keeping
 // the old flight origin as its lock offset would leave the old globe on screen.
 if(trip&&idx>=0&&factor!==1){
  trip=null;manual=false;view.p.copy(frameOf(here,idx));
  Object.assign(view,{d:wanted.d,az:wanted.az,el:wanted.el});
 }
 if(wasIntro){intro=-1;if(view.d<10*sol.unit){here=sol;idx=3;}else if(view.d>wide(sol)*12){here=galaxy;idx=-1;}refresh();}if(trip||wasIntro||!manual){if(trip||wasIntro){if(here!==galaxy&&(view.p.distanceTo(here.pos)>wide(here)*4||view.d>wide(here)*4)){here=galaxy;idx=-1;}}trip=null;lockOffset.copy(view.p).sub(frameOf(here,idx));manualStartD=view.d;rootAnchor.copy(view.p);rootDistance=view.d;Object.assign(wanted,{az:view.az,el:view.el,d:view.d});refresh();}
 ui.clear();manual=true;wanted.az+=da;wanted.el=clamp(wanted.el+de,-1.54,1.54);const it=env(here)?.items[idx];const min=here===galaxy?1e-7:(it?.r||.38)*here.unit*1.20;wanted.d=clamp(wanted.d*factor,min,105*Math.max(1,1/galCam.aspect));dirty=true;schedule();}
 function schedule(){if(!document.hidden&&!raf&&!canvas.hidden)raf=requestAnimationFrame(frame);}
 let inspect=false;const quality=renderQuality();let fittedW=0,fittedH=0,fittedRatio=0;
 function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const a=w/h,changed=Math.abs(galCam.aspect-a)>.01;const adaptive=Math.min(devicePixelRatio||1,1.45,Math.sqrt(1060000/(w*h)))*quality.level.scale;
 const ratio=inspect?Math.max(adaptive,Math.min(devicePixelRatio||1,paused?2:1.35,Math.sqrt((paused?2350000:1500000)/(w*h)))):adaptive;if(w===fittedW&&h===fittedH&&ratio===fittedRatio)return;fittedW=w;fittedH=h;fittedRatio=ratio;for(const c of [localCam,galCam,skyCam]){c.aspect=a;c.updateProjectionMatrix();}dpr=ratio;renderer.setDrawingBufferSize(w,h,dpr);parts.skyMat.uniforms.dpr.value=dpr;if(mw){mw.stars.material.uniforms.dpr.value=dpr;mw.volume.material.uniforms.steps.value=quality.level.steps;}if(changed&&!manual&&!trip&&intro<0){view.d=wanted.d=distance(here,idx);}dirty=true;}
 function update(dt){
 if(intro>=0){if(!paused)intro+=dt;const earth=solar.items[3].xyz;const pull=smooth((intro-2.2)/4.9),escape=smooth((intro-7.25)/7.9);const ang=Math.atan2(earth.x,earth.z)-mix(.255,.59,smooth(intro/3));view.p.copy(earth).addScaledVector(tmp.set(Math.cos(ang),0,-Math.sin(ang)),-.32).multiplyScalar((1-pull)*sol.unit).add(home).lerp(zero,smooth((escape-.53)/.47));view.az=angle(ang,.45,pull);view.el=mix(.10,.55,pull)+escape*.41;view.d=alog(alog(2.73*sol.unit*Math.max(1,.84/galCam.aspect),wide(sol),pull),wide(galaxy),escape);Object.assign(wanted,{az:view.az,el:view.el,d:view.d});if(escape>.32&&here!==galaxy){here=galaxy;refresh();}if(escape>=1){intro=-1;ui.wake();}return;}
 if(trip){const tr=trip;tr.k=tr.duration?Math.min(1,tr.k+dt/tr.duration):1;const k=smooth(tr.k),dest=frameOf(here,idx);view.d=flightPose(tr.origin,dest,tr.d0,wanted.d,tr.k,view.p);view.az=mix(tr.az0,wanted.az,k);view.el=mix(tr.el0,wanted.el,k);if(tr.k===1)trip=null;return;}
 const k=pref.matches?1:1-Math.exp(-dt*13);view.az=mix(view.az,wanted.az,k);view.el=mix(view.el,wanted.el,k);view.d=alog(view.d,wanted.d,k);
 if(here!==galaxy){const it=env(here).items[idx];let target=frameOf(here,idx).add(lockOffset);if(it&&manual){const start=Math.max(it.r*8,manualStartD/here.unit),t=smooth((view.d/here.unit-start)/Math.max(it.r*27,start*1.38));target.lerp(frameOf(here,it.parent),t);if(t>=1){idx=it.parent;manualStartD=view.d;lockOffset.set(0,0,0);refresh();}}
 view.p.copy(target);if(manual&&it?.link&&view.d<wide(it.link)*2.6){here=it.link;idx=-1;nearSite=here;lockOffset.copy(view.p).sub(here.pos);refresh();}else if(manual&&view.d>wide(here)*3.9){nearSite=here;rootAnchor.copy(view.p);rootDistance=view.d;here=here.region?book.get(here.region):galaxy;idx=here===galaxy?-1:env(here).items.findIndex(q=>q.link===nearSite);lockOffset.copy(view.p).sub(frameOf(here,idx));parents=[];refresh();}}
 if(here===galaxy&&manual){const pivot=sight||nearSite||sol;const blend=smooth((Math.log10(view.d/Math.max(1.0,rootDistance)))/1.34);if(sight&&view.d<rootDistance){view.p.lerpVectors(rootAnchor,pivot.pos,1-Math.min(1,view.d/rootDistance));}else view.p.lerpVectors(rootAnchor,zero,blend);if(view.d<wide(pivot)*2.4&&view.p.distanceTo(pivot.pos)<wide(pivot)*2.5){here=pivot;idx=-1;lockOffset.copy(view.p).sub(pivot.pos);manualStartD=view.d;sight=null;refresh();}}
 }
 function render(){const credits=[];const dir=direction(view.az,view.el);skyCam.position.set(0,0,0);skyCam.lookAt(tmp.copy(dir).negate());parts.panorama.position.set(0,0,0);renderer.setRenderTarget(null);renderer.clear(true,true,true);renderer.render(distant,skyCam);renderer.clearDepth();
 galCam.near=Math.max(1e-12,Math.min(.001,view.d*.0001));galCam.updateProjectionMatrix();galCam.position.copy(view.p).addScaledVector(dir,view.d);galCam.quaternion.copy(skyCam.quaternion);galCam.updateMatrixWorld();const visibility=smooth((Math.log10(view.d)+2.1)/2.55);if(visibility>.001){
 if(!mw){assets.request('field',80);mw=makeGalaxy(assets.get('field'));mw.stars.material.uniforms.dpr.value=dpr;mw.volume.material.uniforms.steps.value=quality.level.steps;}
 mw.update(time);mw.volume.material.uniforms.gain.value=visibility;mw.stars.material.uniforms.strength.value=.71*visibility;renderer.render(mw.scene,galCam);
 }marks.update(galCam,dpr);renderer.render(marks.scene,galCam);
 const candidates=new Set([here,trip?.before,nearSite,intro>=0?sol:null]);for(const entry of [...candidates])if(entry?.region)candidates.add(book.get(entry.region));const regions=[...candidates].filter(v=>v&&v!==galaxy).sort((a,b)=>b.unit-a.unit);for(const place of regions){const localD=view.d/place.unit,dist=view.p.distanceTo(place.pos)/place.unit;const followingComet=place===here&&env(here)?.items[idx]?.comet;if(!followingComet&&(localD>Math.max(4500,place.span*90)||dist>Math.max(3000,place.span*50)))continue;
 const e=env(place);
 if(place.plate&&assets.quality(place.plate).grade!=='fallback')credits.push(place.plate);
 localCam.position.copy(view.p).sub(place.pos).divideScalar(place.unit).addScaledVector(dir,localD);localCam.quaternion.copy(skyCam.quaternion);localCam.near=Math.max(.001,localD*.00018);localCam.far=Math.max(1500,localD+dist+800);localCam.updateProjectionMatrix();localCam.updateMatrixWorld();if(place!==here)for(const fn of e.updates)fn(time,localCam);
 for(const fn of e.cameraUpdates)fn(localCam,time);
 fitGlobes(e,localCam,canvas.height,assets,place===sol&&here===sol&&intro<0&&!trip,surfaceKey(idx));e.updateView?.(time,localCam,renderer);
 for(const line of e.lines){const parent=line.userData.parentIndex;line.visible=parent!=null?(idx===parent||e.items[idx]?.parent===parent)&&localD<60:localD>(place===sol?6:2);}
 for(const it of e.items){if(it.link){const separation=localCam.position.distanceTo(it.xyz);it.anchor.visible=separation*place.unit>it.link.unit*50;it.anchor.scale.setScalar(Math.min(1,Math.max(.00000001,separation*.010)));}}if(place===sol)parts.belt.material.opacity=.24*smooth((localD-5)/23);renderer.clearDepth();renderer.render(e.scene,localCam);}showImageNotes(credits);}
 function frame(stamp){
  raf=0;
  if(document.hidden||canvas.hidden)return;
  const cameraSettled=Math.abs(Math.log(view.d/wanted.d))+Math.abs(view.az-wanted.az)+Math.abs(view.el-wanted.el)<=.00004;
  const inspecting=here!==galaxy&&idx>=0&&intro<0&&!trip&&cameraSettled&&!pts.size?(paused?'paused':'tracking'):false;
  if(inspecting!==inspect){inspect=inspecting;fit();}
  const idleScene=!dirty&&!paused&&intro<0&&!trip&&cameraSettled;
  // Preserve continuous motion while parked; interaction gets every available frame.
  if(!frameDue(stamp,old,idleScene)){schedule();return;}
  const dt=old?Math.min(.65,(stamp-old)/1000):1/60;
  if(old&&!paused&&quality.sample(dt,idleScene))fit();
  old=stamp;
  if(!paused)time+=dt;
  const e=env(here);
  if(e)for(const fn of e.updates)fn(time,localCam);
  update(dt);

  try{render();}catch(error){fail(error);return;}
  if(canvas.hidden)return;
  if(!stage.dataset.sceneReady){stage.dataset.sceneReady='true';assets.wake();marks.loadNeighbors(()=>{dirty=true;schedule();});}
  dirty=false;
  const moving=trip||Math.abs(Math.log(view.d/wanted.d))+Math.abs(view.az-wanted.az)+Math.abs(view.el-wanted.el)>.00004;
  if(!paused||moving)schedule();else old=0;
 }
 function pick(x,y){if(trip)return;const rect=canvas.getBoundingClientRect(),mx=x-rect.left,my=y-rect.top;const hit=(p,cam)=>{const v=tmp.copy(p).project(cam);return Math.abs(v.z)>1?1e8:Math.hypot((v.x+1)*rect.width/2-mx,(1-v.y)*rect.height/2-my);};if(here===galaxy){const candidates=[...book.values()].filter(v=>v!==galaxy).map(v=>[hit(v.pos,galCam),v]).sort((a,b)=>a[0]-b[0]);if(candidates[0]?.[0]<28){const group=candidates.filter(([err])=>err<Math.min(22,candidates[0][0]+11)).map(v=>v[1]);if(group.length>1)ui.nearby(group);else go(candidates[0][1]);}return;}
 const set=env(here).items,ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*mx/rect.width-1,1-2*my/rect.height),localCam);let best=-1,depth=Infinity;for(let i=0;i<set.length;i++){const it=set[i],hits=it.mesh?ray.intersectObject(it.mesh,false):[];if(hits.length&&hits[0].distance<depth){depth=hits[0].distance;best=i;}}
 if(best<0){let nearest=19;set.forEach((it,i)=>{const d=hit(it.xyz,localCam);if(d<nearest){nearest=d;best=i;}});}if(best>=0)focus(best);}
 const pts=new Map();let moved=false,sx=0,sy=0;const separation=()=>{const [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 canvas.addEventListener('pointerdown',ev=>{if(ev.button!==0||pts.size>=2)return;ui.clear();ui.wake();canvas.setPointerCapture(ev.pointerId);if(!pts.size){sx=ev.clientX;sy=ev.clientY;moved=false;}else moved=true;pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});});
 canvas.addEventListener('pointermove',ev=>{const p=pts.get(ev.pointerId);if(!p){if(here===galaxy&&!trip){mouse={x:ev.clientX,y:ev.clientY};}return;}const two=pts.size===2,before=two?separation():0,dx=ev.clientX-p.x,dy=ev.clientY-p.y;p.x=ev.clientX;p.y=ev.clientY;if(!moved&&Math.hypot(p.x-sx,p.y-sy)<4)return;moved=true;const size=Math.max(280,Math.min(canvas.clientWidth,canvas.clientHeight));if(two&&before>3&&separation()>3)controls(0,0,Math.pow(before/separation(),here===galaxy?1.65:1.12));else if(!two)controls(-dx*3.5/size,dy*2.9/size,1);});canvas.addEventListener('pointerup',ev=>{if(!moved&&pts.has(ev.pointerId))pick(ev.clientX,ev.clientY);pts.delete(ev.pointerId);});for(const n of ['pointercancel','lostpointercapture'])canvas.addEventListener(n,ev=>pts.delete(ev.pointerId));canvas.addEventListener('wheel',ev=>{ev.preventDefault();if(here===galaxy&&ev.deltaY<0&&!trip&&!sight){const rect=canvas.getBoundingClientRect(),candidate=marks.nearest(galCam,rect,ev.clientX,ev.clientY);if(candidate){sight=candidate;nearSite=candidate;rootAnchor.copy(view.p);rootDistance=view.d;}}const scale=here===galaxy?.0052:.0026;controls(0,0,Math.exp(clamp(ev.deltaY*(ev.deltaMode===1?.095:scale),-1.85,1.85)));},{passive:false});
 window.addEventListener('keydown',ev=>{if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.tagName==='BUTTON'&&['Enter',' '].includes(ev.key))return;const k=ev.key;if(k==='Escape')back();else if(k==='Home')go(galaxy);else if(k===' ')toggle();else if(/^\d$/.test(k)&&here===sol)focus(Number(k));else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(k))controls(k==='ArrowLeft'?.14:k==='ArrowRight'?-.14:0,k==='ArrowUp'?.12:k==='ArrowDown'?-.12:0,k==='-'?1.5:k==='='||k==='+'?.66:1);else return;ev.preventDefault();});
 document.addEventListener('visibilitychange',()=>{old=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();});pref.addEventListener('change',e=>{if(e.matches){paused=true;stat();if(intro>=0)go(galaxy);else schedule();}});
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();fail('WebGL context lost');});canvas.addEventListener('webglcontextrestored',()=>location.reload());fit();stat();if(pref.matches){here=galaxy;view.p.set(0,0,0);view.d=wanted.d=wide(galaxy);view.az=wanted.az=.44;view.el=wanted.el=.96;}function applyRoute(route,{announce=false}={}){
  intro=-1;here=route.info;nearSite=here===galaxy?nucleus:here;trip=null;manual=false;parents=[];sight=null;lockOffset.set(0,0,0);rootAnchor.set(0,0,0);
  const e=env(here);if(e)e.updates.forEach(fn=>fn(time,localCam));
  idx=e?.items.findIndex(it=>it.name===route.target||it.id===route.target)??-1;
  if(e?.items[idx]?.interstellar){e.comets.startEncounter(e.items[idx].id,time);e.updates.forEach(fn=>fn(time,localCam));}
  view.p.copy(frameOf(here,idx));view.d=wanted.d=distance(here,idx);const [az,el]=orientation(here,idx);view.az=wanted.az=az;view.el=wanted.el=el;
  refresh();if(announce||here.cat==='nebula')ui.announce(e?.items[idx]?(e.items[idx].name):here.name);
  schedule();
 }
 // Parent navigation can change while previews decode. Preserve the unfragmented intro.
 const directHash=parentSceneHash()??location.hash;
 const direct=directHash&&parsedScene(directHash);
 if(direct){
  if(location.hash!==directHash)history.replaceState(history.state,'',location.pathname+location.search+directHash);
  applyRoute(direct);
 }
 if(embedded)window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='universe:navigate')return;
  const hashValue=event.data.hash,destination=parsedScene(hashValue);if(!destination)return;
  if(location.hash!==hashValue)history.replaceState(history.state,'',location.pathname+location.search+hashValue);
  applyRoute(destination,{announce:true});
 });
 booted=true;refresh();new ResizeObserver(()=>{fit();if(dirty)schedule();}).observe(stage);schedule();
 if(embedded){
  document.documentElement.dataset.universeRoute='ready';
  window.parent.postMessage({type:'universe:ready'},location.origin);
 }
}
start().catch(fail);
