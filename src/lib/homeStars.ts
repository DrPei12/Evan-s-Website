export type Star = { id: number; x: number; y: number; ax: number; ay: number; light: number; color: number[]; peak: number }
export type StarCatalog = { width: number; height: number; tile: number; stars: Star[] }
export type Point = { x: number; y: number }

export const ENTRANCE = { hold: 450, travel: 2450, name: 2350, end: 3220 }

export function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export function coverFrame(width: number, height: number, imageWidth: number, imageHeight: number) {
  const scale = Math.max(width / imageWidth, height / imageHeight)
  return { scale, x: (width - imageWidth * scale) * (width < 640 ? .68 : .5), y: (height - imageHeight * scale) * .52 }
}

// A font-independent, filled EP glyph. Every target is allocated to an existing star.
export function monogramTargets(count: number, width: number, height: number): Point[] {
  const span = Math.min(width * (width < 640 ? .86 : .64), height * .84)
  const cx = width / 2, cy = height * .48
  const letterCount = Math.round(count * .74)
  const candidates: Point[] = []
  const halton = (index: number, base: number) => {
    let value = 0, fraction = 1
    while (index > 0) { fraction /= base; value += fraction * (index % base); index = Math.floor(index / base) }
    return value
  }
  for (let index = 1; candidates.length < letterCount; index++) {
    const x = halton(index, 2) * 136, y = halton(index, 3) * 100
    const e = x <= 57 && (x < 14 || y < 14 || (y >= 43 && y <= 57 && x < 48) || y > 86)
    const p = x >= 76 && (x < 90 || (y < 14 && x < 127) || (y > 43 && y < 57 && x < 127) || (x >= 122 && y >= 10 && y <= 48))
    if (e || p) candidates.push({ x, y })
  }
  const targets: Point[] = []
  for (let i = 0; i < letterCount; i++) {
    const p = candidates[i]
    targets.push({ x: cx + (p.x - 68) / 136 * span * .52, y: cy + (p.y - 50) / 100 * span * .39 })
  }
  for (let i=0; i<count-letterCount; i++) {
    const angle=i/(count-letterCount)*Math.PI*2
    // Three fine bands, without random dispersion or independent orbit particles.
    const band=1+(halton(i+1, 3)-.5)*.075
    const x=Math.cos(angle)*span*.49*band, y=Math.sin(angle)*span*.27*band
    targets.push({x:cx+x*.994-y*.11,y:cy+x*.11+y*.994})
  }
  return targets
}

// Balanced spatial assignment preserves neighborhoods and reduces crossing paths.
export function matchStars(sources: Point[], targets: Point[]): number[] {
  const result = new Array<number>(sources.length)
  const pair = (a: number[], b: number[], depth: number) => {
    if (a.length <= 1) { if (a.length) result[a[0]]=b[0]; return }
    const axis = depth % 2 ? 'y' : 'x'
    a.sort((i,j)=>sources[i][axis]-sources[j][axis] || i-j)
    b.sort((i,j)=>targets[i][axis]-targets[j][axis] || i-j)
    const middle=Math.floor(a.length/2)
    pair(a.slice(0,middle),b.slice(0,middle),depth+1)
    pair(a.slice(middle),b.slice(middle),depth+1)
  }
  pair(sources.map((_,i)=>i),targets.map((_,i)=>i),0)
  return result
}
