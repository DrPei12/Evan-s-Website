import {Vector3} from 'three';
import data from './exoplanets.json';
import {deg} from './system.js';
export const home=new Vector3(8.2,.021,0);
export function coords(ra,dec,pc){const a=ra*deg,b=dec*deg,x=Math.cos(b)*Math.cos(a),y=Math.cos(b)*Math.sin(a),z=Math.sin(b),k=pc/1000;return home.clone().add(new Vector3(-(-.05487556*x-.87343709*y-.48383502*z),-.86766615*x-.19807637*y+.45598378*z,.49410943*x-.44482963*y+.74698224*z).multiplyScalar(k));}
export const groups={system:'恒星系统',nebula:'星云',cluster:'星团',compact:'致密天体'};
export const book=new Map();
function put(id,name,cat,ra,dec,pc,props={}){const item={id,name,cat,pos:coords(ra,dec,pc),pc,children:[],span:32,unit:1.3e-8,...props};book.set(id,item);return item;}
export const galaxy=put('galaxy','银河系','galaxy',0,0,0,{pos:new Vector3(),unit:1,span:15});
export const sol=put('sol','太阳系','solar',0,0,0,{span:61});
const hostNames={'Proxima Cen':'比邻星','55 Cnc':'巨蟹座 55','51 Peg':'飞马座 51','tau Boo':'牧夫座 τ','Pr0201':'Pr0201','Pr0211':'Pr0211'};
for(const row of data){const id=row.hostname;let obj=book.get(id);if(!obj)obj=put(id,hostNames[id]||id,['PSR B1257+12','WD 1856+534'].includes(id)?'compact':'system',row.ra,row.dec,row.sy_dist,{family:id==='PSR B1257+12'?'pulsar':id==='WD 1856+534'?'dwarf':'star',heat:row.st_teff||4100,planets:[],span:14});obj.planets.push(row);}
export const moons=[
 ['火卫一','phobos',4,.135,1.22,.3189,.17],['火卫二','deimos',4,.094,1.92,1.263,1.7],
 ['木卫一 · 艾奥','io',5,.26,3.16,1.769,.6],['木卫二 · 欧罗巴','europa',5,.236,4.05,3.551,2.6],['木卫三 · 盖尼米德','ganymede',5,.34,5.02,7.155,4.1],['木卫四 · 卡利斯托','callisto',5,.31,6.28,16.689,5.5],
 ['土卫一 · 米玛斯','mimas',6,.126,4.62,.942,1.4],['土卫二 · 恩克拉多斯','enceladus',6,.155,4.95,1.370,4.4],['土卫四 · 狄俄涅','dione',6,.19,5.40,2.737,2.0],['土卫五 · 瑞亚','rhea',6,.245,5.94,4.518,3.4],['土卫六 · 泰坦','titan',6,.32,6.86,15.945,5.6],['海卫一 · 特里同','triton',8,.24,2.54,5.877,.6]
];
const neb=[
 ['M42','猎户座大星云',83.82,-5.39,410,'heic0601a','nursery',[['梯形星团 θ¹ Ori C','blue'],['原行星盘 177–341','disk']]],
 ['M16','鹰状星云',274.7,-13.8,1750,'heic1501a','pillar',[['创生之柱','cloud']]],
 ['M8','礁湖星云',270.9,-24.38,1250,'heic1808a','nursery',[['赫歇尔 36','blue']]],
 ['Carina','船底座大星云',161.27,-59.7,2300,'heic0707a','nursery',[['海山二','wind']]],
 ['M1','蟹状星云',83.63,22.01,2000,'heic0515a','remnant',[['蟹状星云脉冲星','@crab']]],
 ['NGC6543','猫眼星云',269.64,66.63,1000,'heic0414a','shell',[['中央星 HD 164963','wind']]],
 ['NGC5189','NGC 5189 行星状星云',203.39,-65.97,550,'heic1220a','shell',[['中央星系统','wind']]],
 ['B33','马头星云',85.25,-2.46,420,'heic1307a','pillar',[['马头尘柱','cloud']]]
];
for(const [id,name,ra,dec,pc,plate,family,inside] of neb)put(id,name,'nebula',ra,dec,pc,{plate,family,inside,span:17,unit:family==='shell'?1.8e-5:.00032});
const clusters=[
 ['M44','蜂巢星团',130.1,19.67,187,'open',['@Pr0201','@Pr0211']],
 ['Mel25','毕星团',66.75,15.87,47,'open',['@K2-25','@K2-136']],
 ['M45','昴星团',56.75,24.12,136,'blue',['昴宿六 · Alcyone','昴宿四 · Maia','昴宿五 · Merope']],
 ['NGC6811','NGC 6811',294.3,46.38,1100,'open',['@Kepler-66','@Kepler-67']],
 ['NGC869','英仙座双星团',34.85,57.13,2300,'double',['NGC 869 星核','NGC 884 星核']],
 ['M13','武仙座球状星团',250.42,36.46,7100,'globular',['中心恒星密集区','外围红巨星群']],
 ['Omega','半人马座 ω',201.70,-47.48,5200,'globular',['中央星核','红巨星分支']],
 ['47Tuc','杜鹃座 47',6.02,-72.08,4500,'globular',['毫秒脉冲星 47 Tuc J']]
];
for(const [id,name,ra,dec,pc,family,inside]of clusters)put(id,name,'cluster',ra,dec,pc,{family,inside:inside.map(x=>x[0]==='@'?[book.get(x.slice(1))?.name||x.slice(1),x]:[x,x.includes('脉冲星')?'pulsar':x.includes('星核')||x.includes('密集')||x.includes('群')||x.includes('分支')?'knot':family==='blue'?'blue':'giant']),unit:family==='globular'?.00065:.00025,span:14});
for(const [id,name,ra,dec,pc,family,inside] of [
 ['crab','蟹状星云脉冲星',83.63,22.01,2000,'pulsar',[]],['vela','船帆座脉冲星',128.84,-45.18,287,'pulsar',[]],['geminga','杰明加脉冲星',98.48,17.77,250,'pulsar',[]],['sirius','天狼星双星',101.29,-16.72,2.64,'dwarf',[['天狼星 A','blue']]],['eri','波江座 40 B',63.82,-7.65,5,'dwarf',[['波江座 40 C','red']]],['cygx1','天鹅座 X-1',299.59,35.20,2200,'binaryBH',[['蓝超巨星 HDE 226868','blue']]],['sgr1935','磁星 SGR 1935+2154',293.73,21.90,6600,'magnetar',[]]
])put(id,name,'compact',ra,dec,pc,{family,inside,span:9});
export const nucleus=put('core','人马座 A*','core',0,0,0,{pos:new Vector3(),inside:[['人马座 A*','hole'],['S2 · S0-2','blue']],span:16,unit:3.2e-7});
for(const group of book.values())for(const [,kind] of group.inside||[]){if(kind.startsWith('@')){const child=book.get(kind.slice(1));if(child){child.region=group.id;const sep=child.pos.distanceTo(group.pos);if(group.cat==='cluster')group.unit=Math.max(group.unit,sep/9.8);}}}
export const byGroup=kind=>[...book.values()].filter(v=>v.cat===kind);
export function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
