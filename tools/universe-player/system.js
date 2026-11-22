import {Vector3} from 'three';
export const tau=Math.PI*2,deg=Math.PI/180;
export const bodies=[
 {name:'太阳',map:'sun',radius:2.22,tilt:7.25,spin:25,color:'#ffb453'},
 {name:'水星',map:'mercury',radius:.49,axis:7.6,e:.2056,inc:7.005,node:48.33,peri:77.46,phase:19,period:87.969,tilt:.034,spin:58.65,color:'#b0a69c'},
 {name:'金星',map:'venus_atmosphere',radius:.80,axis:11.6,e:.0068,inc:3.395,node:76.68,peri:131.60,phase:76,period:224.70,tilt:177.4,spin:243,color:'#f1c18b'},
 {name:'地球',map:'earth_daymap',radius:.87,axis:16,e:.0167,inc:0,node:0,peri:102.94,phase:203,period:365.256,tilt:23.44,spin:.9973,color:'#81baff'},
 {name:'火星',map:'mars',radius:.61,axis:21.1,e:.0934,inc:1.85,node:49.56,peri:-23.94,phase:183,period:686.98,tilt:25.2,spin:1.026,color:'#dc845a'},
 {name:'木星',map:'jupiter',radius:2.16,axis:29.8,e:.0484,inc:1.304,node:100.47,peri:14.73,phase:48,period:4332.59,tilt:3.13,spin:.414,color:'#dbb597'},
 {name:'土星',map:'saturn',radius:1.87,axis:39.7,e:.0539,inc:2.486,node:113.66,peri:92.60,phase:182,period:10759.2,tilt:26.73,spin:.444,color:'#d9c3a1'},
 {name:'天王星',map:'uranus',radius:1.14,axis:49.5,e:.0473,inc:.773,node:74.02,peri:170.95,phase:285,period:30685.4,tilt:97.77,spin:.718,color:'#9edbdc'},
 {name:'海王星',map:'neptune',radius:1.10,axis:60.1,e:.0086,inc:1.77,node:131.78,peri:44.96,phase:158,period:60189,tilt:28.3,spin:.671,color:'#7899fa'},
 {name:'月球',map:'moon',radius:.237,tilt:6.68,spin:27.322,color:'#cdc7bc'}
];
export function orbit(body,anomaly,out=new Vector3()){
 const localX=body.axis*(Math.cos(anomaly)-body.e),localY=body.axis*Math.sqrt(1-body.e**2)*Math.sin(anomaly);
 const peri=(body.peri-body.node)*deg,node=body.node*deg,inc=body.inc*deg;
 const along=localX*Math.cos(peri)-localY*Math.sin(peri),across=localX*Math.sin(peri)+localY*Math.cos(peri);
 return out.set(along*Math.cos(node)-across*Math.cos(inc)*Math.sin(node),across*Math.sin(inc),-(along*Math.sin(node)+across*Math.cos(inc)*Math.cos(node)));
}
export function position(body,days,out){
 const mean=(body.phase*deg+days*tau/body.period)%tau;let anomaly=mean;
 for(let iter=0;iter<5;iter++)anomaly-=(anomaly-body.e*Math.sin(anomaly)-mean)/(1-body.e*Math.cos(anomaly));
 return orbit(body,anomaly,out);
}
export function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
