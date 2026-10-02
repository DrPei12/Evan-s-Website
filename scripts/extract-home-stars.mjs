// Derive a reversible star layer from the existing photograph. No generated stars.
import sharp from 'sharp'
import fs from 'node:fs/promises'
import crypto from 'node:crypto'

const root = 'public/images/brand/'
const source = await fs.readFile(root + 'evan-earth-horizon.webp')
const { data, info: { width, height } } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const luminance = (x, y) => {
  const i = (y * width + x) * 3
  return data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722
}
const candidates = []
const radius = 5
for (let y = 8; y < height - 8; y++) {
  for (let x = 650; x < width - 8; x++) {
    // Conservative authored exclusion zones: Earth limb, sun, diffuse Milky Way.
    const nx=x/width*2048, ny=y/height*1152
    const earthEdge = 950 * Math.sqrt(Math.max(0, 1 - ((ny - 570) / 660) ** 2))
    if (nx < earthEdge + 35 || Math.hypot(nx - 1238, ny - 323) < 168) continue
    if (ny > 490 && Math.abs(ny - (0.70 * (nx - 1160) + 610)) < 105) continue
    const peak = luminance(x, y)
    if (peak < 64) continue
    let maximum = true
    for (let dy = -2; dy <= 2 && maximum; dy++) for (let dx = -2; dx <= 2; dx++) {
      if ((dx || dy) && luminance(x + dx, y + dy) >= peak) { maximum = false; break }
    }
    if (!maximum) continue
    const ring = []
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) === radius) ring.push(luminance(x + dx, y + dy))
    }
    ring.sort((a,b) => a-b)
    const background = ring[Math.floor(ring.length / 2)]
    if (peak - background < 38 || background > 70) continue
    candidates.push({ x, y, peak, contrast: peak - background })
  }
}
// Non-overlapping cutouts give each source pixel exactly one owner.
candidates.sort((a,b) => b.contrast-a.contrast || a.y-b.y || a.x-b.x)
const occupied = new Uint8Array(width * height)
const selected = []
for (const star of candidates) {
  let overlap = false
  for (let dy=-radius;dy<=radius && !overlap;dy++) for (let dx=-radius;dx<=radius;dx++) {
    if (occupied[(star.y+dy)*width+star.x+dx]) { overlap=true; break }
  }
  if (overlap) continue
  selected.push(star)
  for (let dy=-radius;dy<=radius;dy++) for (let dx=-radius;dx<=radius;dx++) occupied[(star.y+dy)*width+star.x+dx]=1
}
selected.sort((a,b)=>a.y-b.y || a.x-b.x)
const tile = radius*2+1
const columns = 64
const atlasWidth = columns*tile
const atlasHeight = Math.ceil(selected.length/columns)*tile
const atlas = Buffer.alloc(atlasWidth*atlasHeight*3)
const base = Buffer.from(data)
const stars = []
let reconstructionError = 0
for (let id=0;id<selected.length;id++) {
  const {x,y,peak,contrast}=selected[id]
  const median=[]
  for(let c=0;c<3;c++) {
    const values=[]
    for(let dy=-radius;dy<=radius;dy++) for(let dx=-radius;dx<=radius;dx++) {
      if(Math.max(Math.abs(dx),Math.abs(dy))===radius) values.push(data[((y+dy)*width+x+dx)*3+c])
    }
    values.sort((a,b)=>a-b); median.push(values[Math.floor(values.length/2)])
  }
  const ax=(id%columns)*tile, ay=Math.floor(id/columns)*tile
  for(let dy=-radius;dy<=radius;dy++) for(let dx=-radius;dx<=radius;dx++) {
    const weight=1-Math.max(0,Math.min(1,(Math.hypot(dx,dy)-3)/2))
    for(let c=0;c<3;c++) {
      const offset=((y+dy)*width+x+dx)*3+c
      const removed=Math.round(Math.max(0,data[offset]-median[c])*weight)
      base[offset]-=removed
      atlas[((ay+dy+radius)*atlasWidth+ax+dx+radius)*3+c]=removed
      reconstructionError=Math.max(reconstructionError,Math.abs(data[offset]-base[offset]-removed))
    }
  }
  stars.push({id,x,y,ax,ay,light:Math.round(contrast),color:Array.from(data.subarray((y*width+x)*3,(y*width+x)*3+3)),peak:Math.round(peak)})
}
await sharp(base,{raw:{width,height,channels:3}}).webp({lossless:true}).toFile(root+'home-star-base.webp')
await sharp(atlas,{raw:{width:atlasWidth,height:atlasHeight,channels:3}}).png().toFile(root+'home-star-light.png')
await fs.writeFile(root+'home-stars.json',JSON.stringify({width,height,tile,source:'evan-earth-horizon.webp',sha256:crypto.createHash('sha256').update(source).digest('hex'),reconstructionError,stars}))
console.log({stars:stars.length,reconstructionError,width,height})
