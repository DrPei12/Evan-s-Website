import {SphereGeometry} from 'three';

const small=new SphereGeometry(1,20,14);
const medium=new SphereGeometry(1,44,30);
const large=new SphereGeometry(1,72,48);

// Select by projected diameter in actual drawing-buffer pixels. Non-spheres
// retain their own geometry, including the irregular Phobos and Deimos shapes.
export function fitGlobes(environment,camera,height,assets){
 const focal=height*camera.projectionMatrix.elements[5];
 for(const item of environment.items){
  const mesh=item.mesh;
  if(mesh?.geometry.type!=='SphereGeometry'||mesh.userData.irregular)continue;
  const diameter=focal*item.r/Math.max(.001,camera.position.distanceTo(item.xyz)-item.r);
  if(item.surfaceMap&&diameter>=18)assets.preview(item.surfaceMap);
  const original=mesh.userData.fullGeometry??=mesh.geometry;
  const geometry=diameter<36?small:diameter<150?medium:diameter<480?large:original;
  mesh.geometry=geometry;
  if(mesh.userData.airShell)mesh.userData.airShell.geometry=geometry;
 }
}
