import {isEnglish,onLanguageChange,t} from './locale.js';
import {book,groups,byGroup,galaxy,sol,nucleus} from './catalog.js';
const icons={comet:'M4 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0 M9 14L21 3 M12 16l9-7 M7 12l7-9',back:'M15 5l-7 7 7 7',galaxy:'M3 14c-2-5 5-10 11-9 8 1 9 10 1 14-5 2-11 0-11-4 0-5 10-10 13-5 2 3-4 7-7 5-2-2 3-5 4-3',system:'M2 14c0-3 6-7 12-7s9 4 6 7-9 6-14 5-5-3-4-5z M12 11v2m-1-1h2',nebula:'M3 15c-1-3 1-5 4-5 0-5 7-7 9-2 5-1 8 6 4 9-3 2-5 0-8 1-4 2-8 1-9-3z',cluster:'M7 4v5m-2.5-2.5h5M17 7v4m-2-2h4M10 13v6m-3-3h6m5-1v4m-2-2h4',compact:'M2 14h5l3-8 4 13 3-9 2 4h3',core:'M2 15l20-6 M6 14a6 6 0 1 1 12-3 M18 13a6 6 0 0 1-11 3',menu:'M4 6h16M4 12h16M4 18h16',close:'M6 6l12 12M18 6L6 18',sol:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2 M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z'};
const svg=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const dock=document.querySelector('.dock'),menu=document.querySelector('#catalog'),hint=document.querySelector('#hint'),label=document.querySelector('#label'),stage=document.querySelector('main');
export function interfaceUI(api){let timer,hTimer,mKind='',stamp='',currentInfo=galaxy,selectedId='';
 const translations=new WeakMap();
 function bind(node,paint){
  translations.set(node,paint);
  node.setAttribute('data-u-i18n','');
  paint();
 }
 onLanguageChange(()=>{for(const node of stage.querySelectorAll('[data-u-i18n]'))translations.get(node)?.();});
 const bindText=(node,name)=>{const text=node.appendChild(document.createTextNode(''));bind(node,()=>{text.data=t(name);});};
 const bindLabel=(node,name)=>bind(node,()=>{
  const value=t(name);
  node.setAttribute('aria-label',value);
  if(!hint.hidden&&node.dataset.hintOwner==='true')hint.textContent=value;
 });
 const clear=()=>{menu.hidden=true;menu.replaceChildren();mKind='';hint.hidden=true;};
 function wake(){stage.classList.add('wake');clearTimeout(hTimer);hTimer=setTimeout(()=>stage.classList.remove('wake'),1700);}
 function announce(s){label.replaceChildren();bindText(label,s);label.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>label.classList.remove('show'),1650);}
 function button(name,symbol,run,color,pressed=false){const b=document.createElement('button');bindLabel(b,name);b.setAttribute('aria-pressed',String(pressed));if(symbol){b.innerHTML=svg(symbol);b.className='indexIcon';}else{b.className='planet'+(name==='土星'?' ring':'');b.style.setProperty('--d','14px');b.style.setProperty('--t',color||'#a7b5cc');b.innerHTML='<span></span>';}if(pressed)b.classList.add('active');b.onclick=()=>{hint.hidden=true;run();};b.onpointerenter=b.onfocus=()=>{if(menu.hidden){hint.textContent=t(name);hint.hidden=false;b.dataset.hintOwner='true';}};b.onpointerleave=b.onblur=()=>{delete b.dataset.hintOwner;hint.hidden=true;};dock.append(b);}
 function list(kind,title,entries){if(mKind===kind){clear();return;}clear();mKind=kind;menu.hidden=false;const header=document.createElement('header');bindText(header,title);const close=document.createElement('button');bindLabel(close,'关闭目录');close.innerHTML=svg('close');close.onclick=clear;header.append(close);menu.append(header);const rows=document.createElement('div');rows.className='rows';menu.append(rows);for(const [name,action,color]of entries){const row=document.createElement('button');row.className='row';bindText(row,name);if(color)row.style.setProperty('--t',color);row.onclick=()=>{clear();action();};rows.append(row);}}
 function showComets(){
  if(mKind==='comets'){clear();return;}
  renderComets();
 }
 function renderComets(){
  clear();mKind='comets';menu.hidden=false;
  const directory=api.comets();
  const header=document.createElement('header');bindText(header,'彗星与星际来客');
  const close=document.createElement('button');bindLabel(close,'关闭目录');close.innerHTML=svg('close');close.onclick=clear;header.append(close);menu.append(header);
  const help=document.createElement('p');help.className='cometHelp';bindText(help,'选择彗星即可跟随观察；星际来客可观看完整飞掠。');menu.append(help);
  for(const group of directory){
   const members=group.items;if(!members.length)continue;
   const section=document.createElement('section');section.className='cometGroup';
   const heading=document.createElement('h3');bindText(heading,group.hostName);
   const count=document.createElement('span');count.textContent=String(members.length);heading.append(count);section.append(heading);
   const rows=document.createElement('div');rows.className='rows';
   for(const it of members){
    const row=document.createElement('button');row.className='row cometRow';row.style.setProperty('--t',it.color);row.setAttribute('aria-pressed',String(currentInfo.id===group.hostId&&selectedId===it.id));
    const name=document.createElement('span');name.className='cometName';bindText(name,it.name.replace(' · 星际彗星',''));row.append(name);
    if(it.interstellar){const badge=document.createElement('span');badge.className='flybyBadge';bindText(badge,'飞掠');row.append(badge);bind(row,()=>row.setAttribute('aria-label',isEnglish()?'Watch '+t(it.name.replace(' · 星际彗星',''))+' fly by '+t(group.hostName):'观看'+it.name+'飞掠'+group.hostName));}
    row.onclick=()=>{clear();api.gotoComet(group.hostId,it.id);};rows.append(row);
   }
   section.append(rows);menu.append(section);
  }
 }

 function sync(info,idx,local,force=false){const key=info.id+'|'+idx;if(!force&&key===stamp)return;stamp=key;currentInfo=info;selectedId=local?.items[idx]?.id||'';clear();dock.replaceChildren();if(info===galaxy){button('太阳系','sol',()=>api.goto(sol));button('彗星','comet',showComets);for(const cat of Object.keys(groups))button(groups[cat],cat,()=>list(cat,groups[cat],byGroup(cat).map(obj=>[obj.name,()=>api.goto(obj)])));button('银心 · 人马座 A*','core',()=>api.goto(nucleus));}
 else{button('返回上一级','back',api.back);button('银河全景','galaxy',()=>api.goto(galaxy));const sep=document.createElement('i');sep.className='sep';dock.append(sep);const all=local.items.map((item,i)=>[item,i]);let entries=all.filter(([item])=>!item.comet);if(all.some(([item])=>item.comet))button('彗星','comet',showComets,null,Boolean(local.items[idx]?.comet));if(info===sol){const host=idx>=0&&local.items[idx].parent>=0?local.items[idx].parent:idx;const kids=all.filter(([item])=>item.parent===host&&host>=0);entries=kids.length?[[local.items[host],host],...kids]:all.filter(([item])=>item.parent<0&&!item.comet);}
 const visit=(it,i)=>it.link?api.goto(it.link):api.focus(i);button('天体目录','menu',()=>list('members',info.name,all.map(([it,i])=>[it.name,()=>visit(it,i),it.color])));for(const [it,i] of entries)button(it.name,null,()=>visit(it,i),it.color,idx===i);}
 }
 const home=document.querySelector('#home');home.onclick=()=>{clear();api.goto(galaxy);};home.disabled=false;
 stage.addEventListener('pointermove',wake);stage.addEventListener('focusin',wake);return {sync,announce,wake,clear,nearby:targets=>list('nearby','视线内的目标',targets.map(obj=>[obj.name,()=>api.goto(obj)])),menuOpen:()=>!menu.hidden};}
