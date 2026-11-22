uniform sampler2D uRays, uNoise, uSky, uStars;
uniform vec2 uSize,uTableSize;
uniform vec3 uCamera,uRight,uUp;
uniform float uZoom,uTime,uObserver,uCritical,uMaxImpact,uPhaseMax;
varying vec2 uvScene;
const float pi=3.14159265359;
float curve(float col,float row){
 vec2 grid=vec2(col*(uTableSize.x-1.),row), cell=floor(grid), frac=fract(grid);
 ivec2 base=ivec2(cell), edge=ivec2(uTableSize)-1;
 return mix(mix(texelFetch(uRays,base,0).r,texelFetch(uRays,min(edge,base+ivec2(1,0)),0).r,frac.x),mix(texelFetch(uRays,min(edge,base+ivec2(0,1)),0).r,texelFetch(uRays,min(edge,base+ivec2(1)),0).r,frac.x),frac.y);
}
vec2 skyUv(vec3 dir){return vec2(atan(dir.z,dir.x)/(2.*pi)+.5,asin(clamp(dir.y,-1.,1.))/pi+.5);}
vec3 starHash(vec2 cell){
 vec3 value=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));value+=dot(value,value.yxz+33.33);return fract((value.xxy+value.yzz)*value.zyx);
}
vec3 pinpoints(vec3 dir){
 vec2 unit=skyUv(dir),grid=vec2(1600.,800.),location=unit*grid,frac=fract(location);
 float polar=max(length(dir.xz),.0001);
 vec3 east=vec3(-dir.z,0.,dir.x)/polar,north=normalize(cross(east,dir));
 vec2 axis=grid/vec2(2.*pi*polar,pi);
 vec3 ddx=dFdx(dir),ddy=dFdy(dir);
 vec2 dx=vec2(dot(east,ddx),dot(north,ddx))*axis,dy=vec2(dot(east,ddy),dot(north,ddy))*axis;
 float determinant=dx.x*dy.y-dx.y*dy.x;
 vec3 sum=vec3(0.);
 for(int iy=-1;iy<=1;iy++)for(int ix=-1;ix<=1;ix++){
  vec2 neighbor=vec2(ix,iy),cell=mod(floor(location)+neighbor,grid);vec3 sampleStar=starHash(cell);
  vec2 delta=frac-neighbor-(.09+.82*sampleStar.xy);
  vec2 screen=vec2(dy.y*delta.x-dy.x*delta.y,-dx.y*delta.x+dx.x*delta.y)/max(abs(determinant),1.e-7);
  float luminosity=.0015+.57*pow(sampleStar.z,26.);
  float footprint=dot(screen,screen)/(.7+.55*sampleStar.z)+dot(delta,delta)*11.;
  vec3 tint=mix(vec3(.68,.80,1.),vec3(1.,.83,.65),sampleStar.x);
  sum+=exp2(-footprint)*luminosity*tint;
 }
 return sum*smoothstep(0.,.05,polar)*(1.-smoothstep(.55,1.5,max(length(dx),length(dy))));
}
vec3 sky(vec3 dir){
 vec3 frame=normalize(vec3(.91*dir.x+.415*dir.y,-.415*dir.x+.91*dir.y,dir.z));
 vec2 coords=skyUv(frame);coords.x+=.22;coords.y=1.-coords.y;
 vec3 dust=texture2D(uSky,coords).rgb;
 vec3 stars=texture2D(uStars,skyUv(dir)).rgb;
 return vec3(.0015,.0022,.0037)+dust*dust*vec3(.039,.046,.063)+pinpoints(dir)+stars*stars*.009;
}
vec3 radiance(float radius,vec3 point,float impact,vec3 tangent,float layer,out float opacity){
 float inner=smoothstep(3.,3.52,radius),outer=1.-smoothstep(14.,29.,radius);
 float theta=atan(point.z,point.x),logr=log(radius/3.),clock=uTime*.23;
 float omega=pow(4.5/radius,1.5),orbit=theta-clock*omega;
 vec2 ring=vec2(cos(orbit),sin(orbit));
 float warp=texture2D(uNoise,ring*.25+vec2(logr*.57,logr*.29)).r-.5;
 float coil=orbit/(2.*pi),shear=logr+.22*warp+.027*sin(3.*orbit-3.8*logr)+.015*sin(7.*orbit+5.*logr);
 vec2 address=vec2(coil+.13*logr,shear);
 float broad=texture2D(uNoise,address*vec2(2.,1.13)+vec2(.13,.04)).g;
 float fold=texture2D(uNoise,address*vec2(4.,2.1)+vec2(.37,.08)).r-.5;
 float swirl=shear+.085*fold+.045*(broad-.5);
 float medium=texture2D(uNoise,vec2(coil*4.+.4*logr,swirl*4.8)+vec2(.07,.15)).g;
 float grain=texture2D(uNoise,vec2(coil*7.+.08*medium,(swirl+.026*medium)*8.)).b;
 float phase=253.*swirl+15.*medium+5.*grain;
 float fiber=.5+.5*sin(phase);fiber=mix(.5,fiber,exp(-.3*pow(fwidth(phase),2.)));
 float lace=1.-smoothstep(.015,.24,abs(grain-.48));
 float knots=texture2D(uNoise,vec2(coil*2.+logr*.21,logr*1.7)+vec2(.73,warp*.12)).r;
 float density=exp(2.45*(broad-.5)+3.65*(medium-.5)+1.55*(grain-.5)+1.35*(knots-.5))*(.40+.39*lace+.36*fiber);
 float speed=sqrt(.5/(radius-1.));
 vec3 rotation=normalize(vec3(-point.z,0.,point.x));
 float alignment=-dot(rotation,tangent)*impact*sqrt(1.-1./radius)/radius;
 float shift=sqrt(1.-1./radius)*sqrt(1.-speed*speed)/(1.-speed*clamp(alignment,-1.,1.));
 float heat=pow(max(0.,(1.-sqrt(3./radius))*pow(4.1/radius,3.)/.145),.25);
 float level=clamp(heat*shift*(.91+.15*broad+.12*medium),0.,1.65);
 vec3 color=mix(vec3(.86,.10,.025),vec3(1.,.40,.13),smoothstep(.25,.78,level));
 color=mix(color,vec3(1.,.77,.51),smoothstep(.70,1.14,level));
 color=mix(color,vec3(.90,.94,1.),smoothstep(1.05,1.52,level));
 float flux=pow(heat,3.8)*pow(shift,3.05)*density*2.5;
 opacity=inner*outer*smoothstep(.02,.26,density)*(.95+.05*inner);
 return color*flux;
}
void main(){
 vec2 pixel=(uvScene-.5)*2.*uSize/min(uSize.x,uSize.y);
 pixel.y-=.025;
 float angle=-.103;pixel=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*pixel;
 vec3 transverse=uRight*pixel.x+uUp*pixel.y;
 vec3 tangent=length(transverse)>1.e-7?normalize(transverse):uRight;
 float slope=length(pixel)*uZoom/uObserver;
 float impact=uObserver*slope/sqrt((1.+slope*slope)*(1.-1./uObserver));
 float dist=impact-uCritical;
 float col=.5+.5*sign(dist)*sqrt(abs(dist)/(dist<0.?uCritical:(uMaxImpact-uCritical)));col=clamp(col,0.,1.);
 float end=curve(col,uTableSize.y-1.);
 vec3 light=vec3(0.);float trans=1.;
 float crossing=mod(atan(-uCamera.y,tangent.y),pi);
 for(int order=0;order<4;order++){
  float phase=crossing+float(order)*pi;
  float invRadius=curve(col,clamp(phase/uPhaseMax,0.,1.)*(uTableSize.y-2.));
  if(phase<end&&invRadius>1./29.&&invRadius<1./3.){
   vec3 hit=uCamera*cos(phase)+tangent*sin(phase);
   vec3 direction=-uCamera*sin(phase)+tangent*cos(phase);
   float opacity;vec3 emission=radiance(1./invRadius,hit,impact,direction,float(order),opacity);
   light+=trans*emission*opacity;trans*=1.-opacity;
  }
 }
 float alpha=max(1.-trans,float(dist<0.));vec3 exposed=1.-exp(-light*1.25);gl_FragColor=vec4(pow(exposed,vec3(.58)),alpha*(1.-smoothstep(.90,1.,max(abs(pixel.x),abs(pixel.y)))));
}
