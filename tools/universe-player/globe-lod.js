import {SphereGeometry,Vector3} from 'three';

const viewDirection=new Vector3(),towards=new Vector3(),projected=new Vector3();
const small=new SphereGeometry(1,20,14);
const medium=new SphereGeometry(1,44,30);
const large=new SphereGeometry(1,72,48);

// Select by projected diameter in actual drawing-buffer pixels. Non-spheres
// retain their own geometry, including the irregular Phobos and Deimos shapes.
export function fitGlobes(environment,camera,height,assets,inspect=false,selectedKey=null){
 let nearest=null,largest=0,selectedSize=0;const forward=camera.getWorldDirection(viewDirection);
 const focal=height*camera.projectionMatrix.elements[5];
 for(const item of environment.items){
  const mesh=item.mesh;
  if(mesh?.geometry.type!=='SphereGeometry')continue;
  const diameter=focal*item.r/Math.max(.001,camera.position.distanceTo(item.xyz)-item.r);
  if(item.surfaceMap&&diameter>=18)assets.preview(item.surfaceMap);
  if(inspect&&item.surfaceMap&&(diameter>largest||item.surfaceMap===selectedKey)&&diameter>=160&&
     towards.copy(item.xyz).sub(camera.position).dot(forward)>0){
   projected.copy(item.xyz).project(camera);
   if(Math.abs(projected.x)<1.08&&Math.abs(projected.y)<1.08){
    if(item.surfaceMap===selectedKey)selectedSize=diameter;
    if(diameter>largest){nearest=item.surfaceMap;largest=diameter;}
   }
  }
  if(mesh.userData.irregular)continue;
  const original=mesh.userData.fullGeometry??=mesh.geometry;
  const geometry=diameter<36?small:diameter<150?medium:diameter<480?large:original;
  mesh.geometry=geometry;
  if(mesh.userData.airShell)mesh.userData.airShell.geometry=geometry;
 }
 if(inspect)assets.approach(selectedSize?selectedKey:nearest,selectedSize||largest);
}
