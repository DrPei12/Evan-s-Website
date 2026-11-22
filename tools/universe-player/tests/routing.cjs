/* Verify the actual parser from source in isolation; browser scenarios are in player.cjs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
const galaxy={id:'galaxy'}, sol={id:'sol'}, trap={id:'TRAPPIST-1'}, named={id:'银河系'};
const book=new Map([['galaxy',galaxy],['sol',sol],['TRAPPIST-1',trap],[named.id,named]]);
const routeCode=source.slice(source.indexOf('function parsedScene('),source.indexOf('async function start(')).trim();
const sandbox={book,galaxy};vm.runInNewContext(routeCode,sandbox);
const parse=sandbox.parsedScene;
for(const [raw,info,target] of [
 ['',galaxy,''], ['#galaxy',galaxy,''], ['#sol/interstellar-farletter',sol,'interstellar-farletter'],
 ['#TRAPPIST-1/TRAPPIST-1%20e',trap,'TRAPPIST-1 e'],['#'+encodeURIComponent(named.id)+'/'+encodeURIComponent('观察对象'),named,'观察对象']
]){const p=parse(raw);assert.equal(p.info,info);assert.equal(p.target,target);}
for(const bad of [null,{}, 7,'http://other.example','##galaxy','#//other.example','#%','#sol/%00','#sol/%ZZ','#sol/bad hash','#sol/a/b','#other','#sol/'+'a'.repeat(510)])assert.equal(parse(bad),null,JSON.stringify(bad));
assert.match(source,/event\.source!==window\.parent\|\|event\.origin!==location\.origin/);
assert.match(source,/window\.parent\.postMessage\(\{type:'universe:route',hash:hashValue,replace\},location\.origin\)/);
assert.doesNotMatch(source,/pushState/);
console.log('passed: actual route parser input shapes, encoded spaces/CJK, unsafe hashes, exact window/origin and no iframe history push');
