import sharp from 'sharp'
import fs from 'node:fs/promises'
const out='output/home-review'
await fs.mkdir(out,{recursive:true})
async function sheet(name,times,w,h,columns) {
  const layers=[]
  const rowHeight=h+42
  for(let i=0;i<times.length;i++) {
    const x=(i%columns)*w,y=Math.floor(i/columns)*rowHeight
    layers.push({input:await sharp(`output/playwright/home-stages/${name}-${times[i]}ms.png`).resize(w,h).toBuffer(),left:x,top:y+42})
    const label=Buffer.from(`<svg width="${w}" height="42"><text x="18" y="28" fill="#e9edf6" font-family="Arial" font-size="18">${name} / ${(times[i]/1000).toFixed(2)}s</text></svg>`)
    layers.push({input:label,left:x,top:y})
  }
  await sharp({create:{width:w*columns,height:rowHeight*Math.ceil(times.length/columns),channels:3,background:'#080e18'}}).composite(layers).png().toFile(`${out}/${name}-entrance-stages.png`)
}
await sheet('desktop',[0,1100,1800,2350,2700,3800],720,450,3)
await sheet('mobile',[0,1100,2350,3800],390,844,4)
const reports=JSON.parse(await fs.readFile('output/playwright/home-final/report.json','utf8'))
for(const item of reports) await fs.copyFile(item.video,`${out}/${item.name}-entrance.webm`)
await fs.copyFile('docs/home-star-continuity.md',`${out}/review-notes.md`)
await fs.copyFile('output/playwright/home-checks/report.json',`${out}/browser-checks.json`)
console.log(out)
