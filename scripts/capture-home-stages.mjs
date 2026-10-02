// Deterministic phase screenshots supplement (not replace) the real-time videos.
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
const out='output/playwright/home-stages'
await fs.mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
const reports=[]
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1})
  const page=await context.newPage()
  await page.clock.install()
  await page.goto(process.env.HOME_PREVIEW_URL || 'http://localhost:3013',{waitUntil:'networkidle'})
  await page.waitForFunction(()=>document.querySelector('[data-evan-payne-starfield]')?.parentElement.dataset.state==='ready')
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100))
  await page.getByRole('button',{name:/Replay particle/}).evaluate(el=>el.click())
  const stages=[]
  let previous=0
  for(const t of [0,450,1100,1800,2350,2700,3100,3800]) {
    await page.clock.runFor(t-previous); previous=t
    // Playwright's clock virtualizes JS/RAF, not the CSS compositor clock.
    // Explicitly seek CSS animations to the same phase as the particle clock.
    await page.locator('[data-evan-hero]').evaluate((hero,time)=>{
      for(const animation of hero.getAnimations({subtree:true})) {
        animation.pause()
        animation.currentTime=Math.max(0,time-2350)
      }
    },t)
    await page.screenshot({path:`${out}/${name}-${t}ms.png`})
    stages.push({t,...await page.locator('[data-evan-payne-starfield]').evaluate(el=>({...el.parentElement.dataset}))})
  }
  reports.push({name,stages})
  await context.close()
}
await browser.close()
await fs.writeFile(`${out}/report.json`,JSON.stringify(reports,null,2))
console.log(reports)
