export const observer=70, critical=Math.sqrt(27)/2, maxImpact=80, phaseMax=Math.PI*3.4, columns=1536, rows=480;
const accel=invRadius=>(1.5*invRadius-1)*invRadius;
export function impactAt(unit){const side=2*unit-1;return critical+(side<0?-critical:maxImpact-critical)*side*side;}
export function trace(){
 const field=new Float32Array(columns*(rows+1)), step=phaseMax/(rows-1);
 for(let col=0;col<columns;col++){
  const impact=Math.max(.0001,impactAt(col/(columns-1)));
  let invRadius=1/observer,velocity=Math.sqrt(Math.max(0,1/(impact*impact)-invRadius**2*(1-invRadius))),end=phaseMax,done=false;
  for(let row=0;row<rows;row++){
   field[row*columns+col]=invRadius;if(done)continue;
   const first=accel(invRadius),middle=accel(invRadius+step*velocity/2),third=accel(invRadius+step*(velocity+step*first/2)/2);
   const next=invRadius+step*(velocity+step*(first+middle+third)/6);
   velocity+=step*(first+2*middle+2*third+accel(invRadius+step*(velocity+step*middle/2)))/6;
   if(next>=1||next<=0){const bound=next>=1?1:0;end=(row+(bound-invRadius)/(next-invRadius))*step;invRadius=bound;done=true;}else invRadius=next;
  }
  field[rows*columns+col]=end;
 }
 return field;
}
