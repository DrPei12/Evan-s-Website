const levels=Object.freeze([
 Object.freeze({scale:1,steps:54}),
 Object.freeze({scale:.86,steps:42}),
 Object.freeze({scale:.73,steps:34}),
 Object.freeze({scale:.60,steps:26}),
]);
export function frameDue(stamp,previous,idle){return !idle||!previous||stamp-previous>=1000/30-1;}
export function renderQuality(){
 let index=0,slow=0,fast=0;
 return {get level(){return levels[index];},sample(dt,idle){
  // A single long task or returning to the tab must not reset visual quality.
  if(!Number.isFinite(dt)||dt<=0)return false;
  const poor=idle?.045:.037,good=idle?.037:.023,elapsed=Math.min(dt,.085);
  slow=dt>poor?slow+elapsed:Math.max(0,slow-elapsed*1.3);
  fast=dt<good?fast+elapsed:Math.max(0,fast-elapsed*2);
  if(slow>=.235&&index<levels.length-1){index++;slow=fast=0;return true;}
  if(fast>=10&&index>0){index--;slow=fast=0;return true;}
  return false;
 }};
}
