import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,PerspectiveCamera,SphereGeometry,Vector3} from 'three';
import {fitGlobes} from '../globe-lod.js';

test('a selected or visibly close globe upgrades while the overview keeps previews',()=>{
 const camera=new PerspectiveCamera(42,1,.01,200);
 const item=(surfaceMap,z,r)=>({surfaceMap,r,xyz:new Vector3(0,0,z),mesh:new Mesh(new SphereGeometry())});
 const earth=item('earth_daymap',-4,1),moon=item('moon',-1,.4),behind=item('mars',1,1);
 const items=[earth,moon,behind],approaches=[],assets={preview(){},approach(key){approaches.push(key);}};
 fitGlobes({items},camera,800,assets,true,'earth_daymap');
 assert.equal(approaches.pop(),'earth_daymap');
 fitGlobes({items},camera,800,assets,true);
 assert.equal(approaches.pop(),'moon');
 earth.xyz.z=moon.xyz.z=-100;
 fitGlobes({items},camera,800,assets,true);
 assert.equal(approaches.pop(),null);
});
