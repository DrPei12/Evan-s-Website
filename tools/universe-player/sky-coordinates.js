import {Vector3} from 'three';
const deg=Math.PI/180;
export const home=new Vector3(8.2,.021,0);
export function coords(ra,dec,pc,out=new Vector3()){const a=ra*deg,b=dec*deg,x=Math.cos(b)*Math.cos(a),y=Math.cos(b)*Math.sin(a),z=Math.sin(b),k=pc/1000;return out.set(-(-.05487556*x-.87343709*y-.48383502*z),-.86766615*x-.19807637*y+.45598378*z,.49410943*x-.44482963*y+.74698224*z).multiplyScalar(k).add(home);}
