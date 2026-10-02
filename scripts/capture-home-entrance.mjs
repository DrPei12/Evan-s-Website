import { chromium } from 'playwright'
import fs from 'node:fs/promises'
const label=process.argv[2] || 'after'
const out=`output/playwright/home-${label}`
await fs.mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
const report=[]
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,recordVideo:{dir:out,size:{width,height}}})
  const page=await context.newPage()
  const errors=[]; page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.HOME_PREVIEW_URL || 'http://localhost:3012',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('[data-evan-payne-starfield]')
  // Use the actual replay control so all frames share the component's clock.
  await page.waitForTimeout(5500)
  await page.getByRole('button',{name:/Replay particle|重播粒子/}).click()
  const start=Date.now()
  const stages=[]
  for(const t of [0,400,1100,1800,2600,3400,4600,6000]) {
    await page.waitForTimeout(Math.max(0,t-(Date.now()-start)))
    await page.screenshot({path:`${out}/${name}-${t}ms.png`})
    stages.push({t,...await page.locator('[data-evan-payne-starfield]').evaluate(el=>({...el.parentElement.dataset}))})
  }
  report.push({name,errors,stages,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),video:await page.video().path()})
  await context.close()
}
await browser.close()
await fs.writeFile(`${out}/report.json`,JSON.stringify(report,null,2))
console.log(report)
