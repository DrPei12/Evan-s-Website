// Named display populations, not observed comet catalogues or live ephemerides.
// Star luminosity comes from the existing archive's radius and temperature.
// Orbit lengths and activity radii use the app's compressed local scene units.
export const COMET_HOST_IDS=Object.freeze(['sol','Proxima Cen','TRAPPIST-1','AU Mic','55 Cnc','HR 8799','PDS 70']);

const styles={
 ice:{color:'#d6eff3',ion:'#86b8f2',dust:'#e8dfcf',dustiness:.72,volatility:1.17,thermalLag:1.7},
 dust:{color:'#efe4d1',ion:'#99bfe9',dust:'#e5cfaa',dustiness:1.45,volatility:.88,thermalLag:3.8},
 mixed:{color:'#dce7e4',ion:'#8bb8eb',dust:'#e6d6b9',dustiness:1.08,volatility:1.02,thermalLag:2.8},
 fresh:{color:'#d2ede0',ion:'#7eb4e9',dust:'#e5ddc9',dustiness:.92,volatility:1.26,thermalLag:2.1}
};

// id, name, axis, eccentricity, inclination, node, perihelion longitude,
// initial mean anomaly, appearance, maximum displayed tail length, core radius.
const systems={
 sol:{name:'太阳系',heat:5772,starRadius:1,radius:2.22,baseAxis:18.8,basePeriod:96,activityBase:10.8,wind:1,rows:[
  ['comet-frost','霜羽彗星',18.8,.67,26,38,82,-18,'ice',6.2,.13],
  ['comet-azure','蓝曳彗星',26,.72,57,147,228,32,'mixed',6.8,.12],
  ['comet-voyager','远帆彗星',31,.64,119,273,320,-44,'dust',6.4,.145]
 ]},
 'Proxima Cen':{name:'比邻星',heat:2900,starRadius:.141,radius:1.62,baseAxis:8,basePeriod:70,activityBase:10,wind:1.14,rows:[
  ['proxima-ember','赤霜彗星',6.1,.28,31,24,86,-24,'dust',4.5,.12],
  ['proxima-dusk','暮尘彗星',7,.35,73,171,236,34,'mixed',4.9,.105],
  ['proxima-glimmer','寒萤彗星',7.6,.29,132,285,321,146,'ice',4.3,.095]
 ]},
 'TRAPPIST-1':{name:'TRAPPIST-1',heat:2566,starRadius:.1192,radius:1.62,baseAxis:10,basePeriod:84,activityBase:12,wind:.88,rows:[
  ['trappist-lyra','七弦彗星',8.2,.46,19,52,111,-16,'mixed',4.8,.11],
  ['trappist-tide','夜汐彗星',9.8,.50,62,197,264,24,'dust',5.3,.135],
  ['trappist-glow','微光彗星',11,.42,146,309,37,166,'ice',4.7,.10]
 ]},
 'AU Mic':{name:'AU Mic',heat:3540,starRadius:.862,radius:1.62,baseAxis:11,basePeriod:84,activityBase:11.3,wind:1.36,rows:[
  ['aumic-gale','岚羽彗星',8.2,.43,24,71,135,-22,'fresh',5.7,.14],
  ['aumic-reed','青穗彗星',9.1,.44,48,152,213,26,'ice',6.3,.12],
  ['aumic-wind','逐风彗星',10.6,.51,112,252,311,76,'mixed',5.8,.115],
  ['aumic-jade','碎玉彗星',10,.36,162,326,58,194,'dust',5.4,.10]
 ]},
 '55 Cnc':{name:'巨蟹座 55',heat:5172,starRadius:.943,radius:1.62,baseAxis:15,basePeriod:102,activityBase:12.3,wind:.94,rows:[
  ['cancri-laurel','桂影彗星',14.6,.60,17,34,103,-19,'mixed',6.4,.135],
  ['cancri-gold','金尘彗星',17,.56,43,132,221,32,'dust',7.2,.155],
  ['cancri-amber','流琥彗星',13,.52,87,231,302,96,'dust',5.8,.12],
  ['cancri-goose','归雁彗星',18.8,.55,139,312,42,216,'ice',6.8,.11]
 ]},
 'HR 8799':{name:'HR 8799',heat:7400,starRadius:1.49338,radius:1.62,baseAxis:21,basePeriod:118,activityBase:14.3,wind:1.24,rows:[
  ['hr8799-plume','白翎彗星',22,.62,13,48,112,-14,'fresh',8.2,.145],
  ['hr8799-blue','蓝焰彗星',24,.56,37,149,239,28,'ice',8.6,.125],
  ['hr8799-song','长歌彗星',19.2,.48,78,242,328,82,'dust',7.5,.17],
  ['hr8799-tide','远汐彗星',23.5,.50,128,331,63,204,'mixed',7.8,.14]
 ]},
 'PDS 70':{name:'PDS 70',heat:4109,starRadius:1.26,radius:1.62,baseAxis:20,basePeriod:128,activityBase:16,wind:1.08,rows:[
  ['pds70-snow','初雪彗星',20.2,.62,22,61,138,-21,'fresh',7.4,.15],
  ['pds70-sail','雾帆彗星',22,.51,58,188,267,31,'dust',8,.17],
  ['pds70-sprout','星芽彗星',18.5,.57,117,291,355,158,'mixed',6.9,.125]
 ]}
};

const visitors={
 sol:{id:'interstellar-farletter',name:'远信 · 星际彗星',q:8.3,e:1.55,inc:67,node:116,peri:244,periTime:32,appearance:'fresh',tail:8.3,r:.15},
 'AU Mic':{id:'interstellar-northpass',name:'北渡 · 星际彗星',q:5.9,e:1.45,inc:104,node:247,peri:19,periTime:48,appearance:'dust',tail:7.4,r:.16},
 'HR 8799':{id:'interstellar-lightchaser',name:'逐光 · 星际彗星',q:11.6,e:1.70,inc:154,node:316,peri:188,periTime:66,appearance:'ice',tail:9.1,r:.13}
};

function seedOf(value){let h=2166136261;for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}

export function cometPopulation(info={id:'sol'}){
 const config=systems[info.id];if(!config)return null;
 const row=info.planets?.find(p=>p.st_rad>0&&p.st_teff>0);
 const heat=row?.st_teff||info.heat||config.heat,starRadius=row?.st_rad||config.starRadius;
 const luminosity=starRadius**2*(heat/5772)**4;
 const gravity=(Math.PI*2/config.basePeriod)**2*config.baseAxis**3;
 // A deliberately compressed illumination mapping preserves the order of
 // stellar luminosities while keeping the red-dwarf activity zone navigable.
 const activityRadius=config.activityBase*luminosity**.11;
 const host={id:info.id,name:info.name||config.name,radius:config.radius,luminosity,activityRadius,gravity,wind:config.wind,illustrative:true};
 const specs=config.rows.map(([id,name,axis,e,inc,node,peri,phase,appearance,tail,r])=>({
  ...styles[appearance],id,name,axis,e,inc,node,peri,phase,r,tail,kind:'bound',hostId:info.id,
  period:config.basePeriod*(axis/config.baseAxis)**1.5,focusDistance:Math.max(20,tail*3.2),
  seed:seedOf(id),illustrative:true
 }));
 const visitor=visitors[info.id];
 if(visitor){
  const {appearance,...details}=visitor,axis=visitor.q/(visitor.e-1);
  specs.push({...styles[appearance],...details,axis,kind:'interstellar',hostId:info.id,
   timeScale:Math.sqrt(axis**3/gravity),encounterLead:18,focusDistance:visitor.tail*3.2,
   seed:seedOf(visitor.id),illustrative:true});
 }
 const orbitExtent=Math.max(...specs.filter(s=>s.kind==='bound').map(s=>s.axis*(1+s.e)));
 return {host,specs,orbitExtent};
}
