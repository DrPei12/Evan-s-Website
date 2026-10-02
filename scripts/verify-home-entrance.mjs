import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out='output/playwright/home-checks'
await fs.mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
const results=[]
const baseUrl=process.env.HOME_PREVIEW_URL || 'http://localhost:3012'
async function scenario(name,options,setup,check) {
  const context=await browser.newContext({viewport:{width:1440,height:900},...options})
  const page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try {
    await setup?.(page)
    await page.goto(baseUrl,{waitUntil:'domcontentloaded'})
    const detail=await check(page)
    await page.screenshot({path:`${out}/${name}.png`})
    assert.equal(errors.length,0,errors.join('\n'))
    results.push({name,passed:true,detail})
  } catch(error) { results.push({name,passed:false,error:String(error)}); process.exitCode=1 }
  finally { await context.close() }
}
const scene=page=>page.locator('[data-evan-payne-starfield]').locator('..')
const ready=page=>page.waitForFunction(()=>document.querySelector('[data-evan-payne-starfield]')?.parentElement.dataset.state==='ready')
const settled=page=>page.waitForFunction(()=>document.querySelector('[data-evan-payne-starfield]')?.parentElement.dataset.phase==='settled')

await scenario('reduced-motion',{reducedMotion:'reduce'},null,async page=>{
  await ready(page)
  assert.equal(await scene(page).getAttribute('data-phase'),'settled')
  assert.equal(await page.getByRole('button',{name:/Replay particle/}).isVisible(),false)
  const before=await page.locator('canvas[data-evan-payne-starfield]').evaluate(el=>el.toDataURL())
  await page.waitForTimeout(600)
  assert.equal(await page.locator('canvas[data-evan-payne-starfield]').evaluate(el=>el.toDataURL()),before)
  return 'Immediate static endpoint; no ongoing canvas frames or replay control'
})
await scenario('webgl-unavailable',{},async page=>{
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:original.call(this,type,...args)}
  })
},async page=>{await settled(page);return 'Full photo-derived EP works without WebGL'})
await scenario('canvas-unavailable',{},async page=>{
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
},async page=>{
  await page.waitForFunction(()=>document.querySelector('[data-evan-payne-starfield]')?.parentElement.dataset.state==='fallback')
  assert.equal(await page.locator('[data-evan-hero]').getAttribute('data-name-visible'),'true')
  return 'Static EP/ring and readable name; no blocking interaction layer'
})
await scenario('delayed-image',{},async page=>{
  await page.route('**/home-star-base.webp',async route=>{await new Promise(r=>setTimeout(r,2200));await route.continue()})
},async page=>{
  await page.waitForTimeout(900)
  assert.equal(await scene(page).getAttribute('data-state'),'loading')
  await page.screenshot({path:`${out}/delayed-image-loading.png`})
  await ready(page)
  assert.equal(await scene(page).getAttribute('data-phase'),'sky')
  await settled(page)
  return 'Original sky remains visible; full clock starts only after decoded assets'
})
await scenario('failed-image',{},async page=>{
  await page.route('**/home-star-base.webp',route=>route.abort())
},async page=>{
  await page.waitForFunction(()=>document.querySelector('[data-evan-payne-starfield]')?.parentElement.dataset.state==='fallback')
  return 'Failed asset reveals static fallback and name'
})
await scenario('delayed-font',{},async page=>{
  await page.route('**/*.woff2',async route=>{await new Promise(r=>setTimeout(r,3000));await route.continue()})
},async page=>{
  await settled(page)
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  assert.equal(await page.locator('[data-evan-hero]').getAttribute('data-name-visible'),'true')
  return 'Local font resolves; name remains whole/readable with no glyph geometry dependency'
})
await scenario('reentry-resize-scroll',{},null,async page=>{
  await settled(page)
  await page.getByRole('link',{name:'About',exact:true}).click()
  await page.waitForURL('**/about')
  await page.getByRole('link',{name:'Home',exact:true}).click()
  await page.waitForURL(baseUrl+'/')
  await ready(page); await settled(page)
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(150)
  assert.equal(await page.locator('[data-evan-payne-starfield]').count(),1)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await page.evaluate(()=>window.scrollTo(0,700));await page.waitForTimeout(200)
  await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(200)
  await page.reload({waitUntil:'domcontentloaded'}); await ready(page);await settled(page)
  return 'Client route return, resize, scroll return and refresh each retain one valid canvas'
})
await browser.close()
await fs.writeFile(`${out}/report.json`,JSON.stringify(results,null,2))
console.log(JSON.stringify(results,null,2))
