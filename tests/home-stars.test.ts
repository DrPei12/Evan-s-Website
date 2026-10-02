import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import crypto from 'node:crypto'
import sharp from 'sharp'
import { coverFrame, matchStars, monogramTargets, smooth } from '../src/lib/homeStars.ts'

test('each extracted star owns original image light, with exact lossless reconstruction', async () => {
  const root = 'public/images/brand/'
  const catalog = JSON.parse(fs.readFileSync(root+'home-stars.json','utf8'))
  const source = fs.readFileSync(root+catalog.source)
  assert.equal(crypto.createHash('sha256').update(source).digest('hex'),catalog.sha256)
  const original = await sharp(source).removeAlpha().raw().toBuffer()
  const base = await sharp(root+'home-star-base.webp').removeAlpha().raw().toBuffer()
  const {data:atlas,info} = await sharp(root+'home-star-light.png').removeAlpha().raw().toBuffer({resolveWithObject:true})
  const ownership = new Set<number>()
  for (const star of catalog.stars) {
    assert(!ownership.has(star.id)); ownership.add(star.id)
    const radius=(catalog.tile-1)/2
    for(let y=0;y<catalog.tile;y++) for(let x=0;x<catalog.tile;x++) for(let c=0;c<3;c++) {
      const offset=((star.y-radius+y)*catalog.width+star.x-radius+x)*3+c
      base[offset]+=atlas[((star.ay+y)*info.width+star.ax+x)*3+c]
    }
  }
  assert(base.equals(original), 'Base + residual must reconstruct the source; no synthetic or duplicate light')
  assert(catalog.stars.length>1000)
})

test('cover coordinates agree with centered desktop and 68% mobile cropping', () => {
  for (const [width,height] of [[1440,900],[390,844],[844,390]]) {
    const f=coverFrame(width,height,2560,1440)
    assert(f.scale*2560>=width); assert(f.scale*1440>=height)
    assert.equal(f.x,(width-2560*f.scale)*(width<640?.68:.5))
    const source={x:1300,y:450}
    const screen={x:source.x*f.scale+f.x,y:source.y*f.scale+f.y}
    assert(Math.abs((screen.x-f.x)/f.scale-source.x)<1e-9)
  }
})

test('assignment is a deterministic bijection and both endpoints have zero velocity', () => {
  const sources=Array.from({length:750},(_,i)=>({x:(i*71)%1440,y:(i*31)%900}))
  const targets=monogramTargets(sources.length,1440,900)
  const assignment=matchStars(sources,targets)
  assert.equal(new Set(assignment).size,sources.length)
  assert.deepEqual(assignment,matchStars(sources,targets))
  assert.equal(smooth(-1),0); assert.equal(smooth(2),1)
  assert(smooth(.0001)<1e-9); assert(1-smooth(.9999)<1e-9)
  assert.equal(new Set(targets.map(p=>`${p.x},${p.y}`)).size,targets.length)
})
