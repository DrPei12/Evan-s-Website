import {Vector3} from 'three';
import {deg,tau} from './system.js';

// Local display units preserve two-body geometry. They are not an ephemeris.
const frames=new WeakMap();
function orbitFrame(spec){
 let frame=frames.get(spec);if(frame)return frame;
 const w=(spec.peri-spec.node)*deg,n=spec.node*deg,i=spec.inc*deg;
 const cw=Math.cos(w),sw=Math.sin(w),cn=Math.cos(n),sn=Math.sin(n),ci=Math.cos(i),si=Math.sin(i);
 frame={u:new Vector3(cw*cn-sw*ci*sn,sw*si,-cw*sn-sw*ci*cn),v:new Vector3(-sw*cn-cw*ci*sn,cw*si,sw*sn-cw*ci*cn)};
 frames.set(spec,frame);return frame;
}
export const isInterstellar=spec=>spec.kind==='interstellar'||spec.e>1;
export function cometGravity(spec){return spec.axis**3*(isInterstellar(spec)?1/spec.timeScale**2:(tau/spec.period)**2);}
function eccentricAnomaly(spec,time){
 const mean=((spec.phase*deg+time*tau/spec.period+Math.PI)%tau+tau)%tau-Math.PI;
 let e=mean;for(let j=0;j<10;j++){const step=(e-spec.e*Math.sin(e)-mean)/(1-spec.e*Math.cos(e));e-=step;if(Math.abs(step)<1e-11)break;}return e;
}
function hyperbolicAnomaly(spec,time){
 const mean=(time-(spec.periTime||0))/spec.timeScale;
 let h=Math.asinh(mean/spec.e);
 for(let j=0;j<14;j++){const step=(spec.e*Math.sinh(h)-h-mean)/(spec.e*Math.cosh(h)-1);h-=Math.max(-1,Math.min(1,step));if(Math.abs(step)<1e-11)break;}return h;
}
export function cometState(spec,time,position=new Vector3(),velocity){
 const {u,v}=orbitFrame(spec);let x,y,vx,vy;
 if(isInterstellar(spec)){
  const h=hyperbolicAnomaly(spec,time),ch=Math.cosh(h),sh=Math.sinh(h),k=Math.sqrt(spec.e*spec.e-1),rate=1/(spec.timeScale*(spec.e*ch-1));
  x=spec.axis*(spec.e-ch);y=spec.axis*k*sh;vx=-spec.axis*sh*rate;vy=spec.axis*k*ch*rate;
 }else{
  const e=eccentricAnomaly(spec,time),c=Math.cos(e),s=Math.sin(e),k=Math.sqrt(1-spec.e*spec.e),rate=tau/(spec.period*(1-spec.e*c));
  x=spec.axis*(c-spec.e);y=spec.axis*k*s;vx=-spec.axis*s*rate;vy=spec.axis*k*c*rate;
 }
 position.copy(u).multiplyScalar(x).addScaledVector(v,y);
 if(velocity)velocity.copy(u).multiplyScalar(vx).addScaledVector(v,vy);
 return position;
}
export function cometPosition(spec,time,out=new Vector3()){return cometState(spec,time,out);}
const sample=new Vector3();
function equilibrium(spec,host,time){
 const distance=cometPosition(spec,time,sample).length();
 const reference=host.activityRadius||10;
 const flux=(reference/Math.max(host.radius||1,distance))**2;
 return 1-Math.exp(-1.05*Math.pow(flux*(spec.volatility||1),1.3));
}
// A finite thermal response reconstructed from the orbit keeps pause, seek and
// reverse-time deterministic, and leaves more activity after perihelion.
export function cometActivity(spec,host,time){
 const lag=spec.thermalLag||2.4;
 return .40*equilibrium(spec,host,time)+.27*equilibrium(spec,host,time-lag)+.18*equilibrium(spec,host,time-2.5*lag)+.10*equilibrium(spec,host,time-4.5*lag)+.05*equilibrium(spec,host,time-7*lag);
}

// Velocity-Verlet under stellar gravity reduced by radiation pressure beta.
// Dust retains its parent's release velocity, then follows its own trajectory.
export function propagateDust(position,velocity,age,gravity,beta,steps=6){
 const dt=age/steps,mu=gravity*(1-beta);
 for(let j=0;j<steps;j++){
  let inverse=1/Math.max(.001,position.lengthSq());
  let acceleration=-mu*inverse*Math.sqrt(inverse);
  velocity.addScaledVector(position,acceleration*dt*.5);
  position.addScaledVector(velocity,dt);
  inverse=1/Math.max(.001,position.lengthSq());acceleration=-mu*inverse*Math.sqrt(inverse);
  velocity.addScaledVector(position,acceleration*dt*.5);
 }
 return position;
}
