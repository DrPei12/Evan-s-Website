import test from 'node:test';
import assert from 'node:assert/strict';
import {frameDue,renderQuality} from '../render-quality.js';
test('one long gap does not reduce detail; repeated sub-27fps frames do',()=>{
 const q=renderQuality();
 assert.equal(q.sample(.65,false),false);
 for(let i=0;i<10;i++)q.sample(.017,false);
 assert.equal(q.level.steps,54);
 for(let i=0;i<6;i++)q.sample(.040,false);
 assert.equal(q.level.steps,42);
 for(let i=0;i<50;i++)q.sample(.070,false);
 assert.equal(q.level.steps,26);
});
test('idle 30fps avoids unnecessary downgrades and quality recovers slowly',()=>{
 const q=renderQuality();
 for(let i=0;i<240;i++)q.sample(.034,true);
 assert.equal(q.level.steps,54);
 for(let i=0;i<5;i++)q.sample(.055,true);
 assert.equal(q.level.steps,42);
 for(let i=0;i<200;i++)q.sample(.034,true);
 assert.equal(q.level.steps,42);
 for(let i=0;i<110;i++)q.sample(.034,true);
 assert.equal(q.level.steps,54);
 assert.equal(frameDue(117,100,true),false);
 assert.equal(frameDue(117,100,false),true);
 assert.equal(frameDue(134,100,true),true);
});
