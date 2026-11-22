import {Vector3} from 'three';
const smooth=x=>x*x*(3-2*x),logmix=(a,b,t)=>Math.exp(Math.log(a)*(1-t)+Math.log(b)*t);
export function flightPose(start,end,d0,d1,t,world=new Vector3()){const gap=start.distanceTo(end),k=smooth(Math.max(0,Math.min(1,t)));let z,w;if(gap<=Math.max(d0,d1)*1.65){z=logmix(d0,d1,k);w=d1<d0?1-(1-k)*Math.min(1,z/d0):k*Math.min(1,z/d1);}else{const mid=Math.max(gap*.78,d0,d1);if(t<=.5){const f=smooth(t*2);z=logmix(d0,mid,f);w=.5*f*z/mid;}else{const f=smooth(t*2-1);z=logmix(mid,d1,f);w=1-.5*(1-f)*z/mid;}}world.lerpVectors(start,end,w);return z;}
