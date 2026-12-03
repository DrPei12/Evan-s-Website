/* Isolated QA for the staged player; no public site requests. Requires Playwright and Chromium. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root=fileURLToPath(new URL('../dist',import.meta.url));
const html='<!doctype html><iframe name="tester" id="player" style="height:98vh;width:98vw" src="/universe-player/#sol/interstellar-farletter"></iframe><script>window.routes=[];addEventListener("message",e=>{if(e.source===player.contentWindow&&e.origin===location.origin)routes.push(e.data)});window.go=(hash)=>player.contentWindow.postMessage({type:"universe:navigate",hash},location.origin);</script>';
const server=http.createServer(async (req,res)=>{
 const location=new URL(req.url,'http://localhost').pathname;
 if(location==='/'){res.setHeader('content-type','text/html; charset=utf-8');res.end(html);return;}
 const prefix='/universe-player/';
 if(!location.startsWith(prefix)){res.writeHead(404).end();return;}
 const rel=location.slice(prefix.length)||'index.html';
 if(!/^([a-zA-Z0-9_./-]+)$/.test(rel)||rel.includes('..')){res.writeHead(404).end();return;}
 try{
  const data=await fs.readFile(path.join(root,rel));
  const mime=rel.endsWith('.html')?'text/html; charset=utf-8':rel.endsWith('.webp')?'image/webp':'text/plain; charset=utf-8';
  res.setHeader('content-type',mime);
  res.end(data);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1000,height:680}});
  const requests=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/universe-player/assets/**',route=>{
   const request=new URL(route.request().url()).pathname;
   requests.push(request);
   if(/\/field\.|\/earth_daymap\./.test(request))return route.abort('failed');
   return route.continue();
  });
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  const frame=page.frameLocator('#player');
  await frame.locator('#stage[data-scene-ready=true]').waitFor({timeout:20000});
  assert.equal(await frame.locator('#recovery').isHidden(),true);
  assert.equal(await frame.locator('canvas').isVisible(),true);
  assert.equal(await frame.getByRole('button',{name:'返回银河全景',exact:true}).isEnabled(),true);
  assert.equal(await frame.locator('#imageAttribution').isHidden(),true);
  assert.equal(await frame.getByRole('link',{name:'素材来源'}).isVisible(),true);
  assert.equal(await frame.getByRole('button',{name:/^彗星$/}).getAttribute('aria-pressed'),'true');
  assert.equal((await page.frames()[1].url()).endsWith('#sol/interstellar-farletter'),true);
  await frame.locator('#pause').focus();
  await frame.locator('#pause').click();
  await frame.locator('#pause[aria-pressed=true]').waitFor({timeout:8000});
  await frame.locator('#home').click();
  await page.waitForFunction(()=>routes.some(m=>m.type==='universe:route'&&m.hash==='#galaxy'),null,{timeout:8000});
  const count=await page.evaluate(()=>routes.length);
  await page.evaluate(()=>go('#TRAPPIST-1/TRAPPIST-1%20e'));
  await frame.getByRole('button',{name:'TRAPPIST-1 e',exact:true}).waitFor({timeout:8000});
  assert.equal(await page.evaluate(()=>routes.length),count,'parent command does not echo');
  await page.evaluate(()=>go('#M42'));
  await frame.locator('#label').filter({hasText:'猎户座大星云'}).waitFor({timeout:8000});
  const credit=frame.locator('#imageAttribution').getByRole('link',{name:/Robberto/});
  await credit.waitFor({timeout:8000});
  const globe=await frame.locator('canvas').boundingBox();
  const caption=await credit.boundingBox();
  assert.ok(caption.y>=globe.y+globe.height-1,'plate credit stays visible outside the canvas');
  await page.evaluate(()=>go('#//evil.invalid/img'));
  assert.equal((await page.frames()[1].url()).endsWith('#M42'),true);
  await page.evaluate(()=>go(''));
  await frame.getByRole('button',{name:'天体目录',exact:true}).waitFor({state:'detached',timeout:8000});
  await page.waitForTimeout(350);
  assert.equal(await frame.locator('#recovery').isHidden(),true,'failed hi-res loads do not enter fatal recovery');
  assert.equal(requests.some(u=>u.includes('field.')),true,'deliberate failed optional asset was requested');
  assert.ok(requests.some(u=>u.includes('heic0601a.')),'selected Orion observation requested');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({firstFrame:true,checks:['same-origin iframe','contextual source access','deep-linked comet','pause','child route event','parent encoded deep link no echo','Orion observation and canvas-external credit','ignore invalid route','blank parent route','optional asset failure'],requests}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
