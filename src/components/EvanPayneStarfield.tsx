'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { coverFrame, ENTRANCE, matchStars, monogramTargets, smooth, type StarCatalog } from '@/lib/homeStars'
import styles from './EvanPayneStarfield.module.css'

type Props = { language: 'en' | 'zh'; onNameVisible: (visible: boolean) => void }
const ASSETS = '/images/brand/'

function loadImage(src: string, signal: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const abort = () => { image.src = ''; reject(new Error('Aborted')) }
    signal.addEventListener('abort', abort, { once: true })
    image.onload = () => { signal.removeEventListener('abort', abort); resolve(image) }
    image.onerror = () => { signal.removeEventListener('abort', abort); reject(new Error(`Image unavailable: ${src}`)) }
    image.src = src
  })
}

export default function EvanPayneStarfield({ language, onNameVisible }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const replayRef = useRef<() => void>(() => undefined)
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    const canvas = canvasRef.current, scene = sceneRef.current
    if (!canvas || !scene) return
    const hero = scene.closest<HTMLElement>('[data-evan-hero]')
    const context = canvas.getContext('2d', { alpha: false })
    const controller = new AbortController()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, disposed = false, elapsed = 0, lastTime = 0, visible = true
    let resizeObserver: ResizeObserver | undefined, observer: IntersectionObserver | undefined
    let draw: (() => void) | undefined
    let nameVisible = false
    const revealName = (value: boolean) => {
      if (nameVisible === value) return
      nameVisible = value; onNameVisible(value)
    }
    const fallback = () => {
      if (disposed) return
      cancelAnimationFrame(frame); controller.abort(); setState('fallback'); revealName(true)
      scene.dataset.phase = 'fallback'
    }
    const onScroll = () => {
      if (!hero || motion.matches) return
      const progress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight)))
      hero.style.setProperty('--hero-interface-opacity', String(Math.max(0, 1 - progress * 1.25)))
      hero.style.setProperty('--hero-interface-y', `${-progress * 54}px`)
    }
    const tick = (time: number) => {
      frame = 0
      if (disposed || !visible || document.hidden) return
      if (lastTime) elapsed += Math.min(time - lastTime, 64)
      lastTime = time; draw?.()
      if (elapsed < ENTRANCE.end && !motion.matches) frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (!frame && visible && !document.hidden && !motion.matches && elapsed < ENTRANCE.end) {
        lastTime = 0; frame = requestAnimationFrame(tick)
      }
    }
    const onVisibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastTime = 0 }
      else start()
    }
    const onMotion = () => {
      if (motion.matches) {
        cancelAnimationFrame(frame); frame = 0; elapsed = ENTRANCE.end
        hero?.style.removeProperty('--hero-interface-opacity'); hero?.style.removeProperty('--hero-interface-y')
        draw?.()
      }
    }
    if (!context) { fallback(); return }
    const failTimer = setTimeout(fallback, 12000)
    Promise.all([
      fetch(ASSETS + 'home-stars.json', { signal: controller.signal }).then(response => {
        if (!response.ok) throw new Error('Star catalog unavailable')
        return response.json() as Promise<StarCatalog>
      }),
      loadImage(ASSETS + 'home-star-base.webp', controller.signal),
      loadImage(ASSETS + 'home-star-light.png', controller.signal),
      Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1500))]),
    ]).then(([catalog, base, light]) => {
      if (disposed || controller.signal.aborted) return
      clearTimeout(failTimer)
      let width = 1, height = 1, ratio = 1
      let cover = coverFrame(1, 1, catalog.width, catalog.height)
      let selected = new Map<number, { x: number; y: number }>()
      const background = document.createElement('canvas')
      const bg = background.getContext('2d', { alpha: false })
      if (!bg) { fallback(); return }
      const resize = () => {
        width = Math.max(1, scene.clientWidth); height = Math.max(1, scene.clientHeight)
        ratio = Math.min(devicePixelRatio || 1, 2)
        canvas.width = background.width = Math.round(width * ratio)
        canvas.height = background.height = Math.round(height * ratio)
        cover = coverFrame(width, height, catalog.width, catalog.height)
        const inView = catalog.stars.filter(star => {
          const x = star.x * cover.scale + cover.x, y = star.y * cover.scale + cover.y
          return x > 12 && x < width - 12 && y > 76 && y < height - 40
        })
        // Bright real peaks, bounded for mobile. Never duplicate a source star.
        const moving = inView.sort((a,b) => b.light-a.light || a.id-b.id).slice(0, width < 640 ? 750 : 1750)
        const sources = moving.map(star => ({ x: star.x * cover.scale + cover.x, y: star.y * cover.scale + cover.y }))
        const targets = monogramTargets(moving.length, width, height)
        const pairing = matchStars(sources, targets)
        selected = new Map(moving.map((star,i)=>[star.id, targets[pairing[i]]]))
        // Cache the photograph and stationary stars. The moving residuals are
        // absent here: at t=0 their exact pixels restore the source photograph.
        bg.setTransform(ratio,0,0,ratio,0,0)
        bg.globalCompositeOperation = 'source-over'
        bg.drawImage(base, cover.x, cover.y, catalog.width * cover.scale, catalog.height * cover.scale)
        bg.globalCompositeOperation = 'lighter'
        const size = catalog.tile * cover.scale
        for (const star of catalog.stars) {
          if (selected.has(star.id)) continue
          bg.drawImage(light, star.ax, star.ay, catalog.tile, catalog.tile,
            (star.x - (catalog.tile - 1) / 2) * cover.scale + cover.x,
            (star.y - (catalog.tile - 1) / 2) * cover.scale + cover.y, size, size)
        }
        scene.dataset.starCount = String(moving.length); draw?.()
      }
      draw = () => {
        const progress = motion.matches ? 1 : smooth((elapsed - ENTRANCE.hold) / ENTRANCE.travel)
        context.setTransform(1,0,0,1,0,0); context.globalCompositeOperation = 'source-over'
        context.drawImage(background, 0, 0)
        context.setTransform(ratio,0,0,ratio,0,0)
        // Bring the photograph gently behind the shared focus plane. This only
        // develops after departure, so the initial sky is the original image.
        const scrim = context.createRadialGradient(width*.5,height*.48,0,width*.5,height*.48,Math.min(width*.54,height*.64))
        scrim.addColorStop(0,`rgba(2,6,18,${.78*progress})`)
        scrim.addColorStop(.55,`rgba(2,6,18,${.63*progress})`)
        scrim.addColorStop(1,'rgba(2,6,18,0)')
        context.fillStyle = scrim; context.fillRect(0,0,width,height)
        context.globalCompositeOperation = 'lighter'
        for (const star of catalog.stars) {
          const target = selected.get(star.id)
          if (!target) continue
          const sx = star.x * cover.scale + cover.x, sy = star.y * cover.scale + cover.y
          const x = sx + (target.x-sx)*progress, y = sy+(target.y-sy)*progress
          // Preserve each star's PSF, color and relative luminosity. A shared
          // focus plane replaces random z-flight, twinkle and size assignments.
          const focus = 1 + (width < 640 ? .4 : .55) * progress
          const size = catalog.tile * cover.scale * focus
          context.drawImage(light,star.ax,star.ay,catalog.tile,catalog.tile,
            x - (catalog.tile-1)/2*cover.scale*focus,
            y - (catalog.tile-1)/2*cover.scale*focus,size,size)
        }
        scene.dataset.phase = progress === 0 ? 'sky' : progress < 1 ? 'converging' : 'settled'
        scene.dataset.progress = progress.toFixed(4)
        revealName(motion.matches || elapsed >= ENTRANCE.name)
      }
      resize(); elapsed = motion.matches ? ENTRANCE.end : 0; draw(); setState('ready')
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(scene)
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
        else { cancelAnimationFrame(frame); frame = 0; lastTime = 0 }
      })
      observer.observe(scene)
      replayRef.current = () => {
        elapsed = 0; lastTime = 0; revealName(false); draw?.(); start()
      }
      start()
    }).catch(() => { if (!controller.signal.aborted) fallback() })
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('scroll', onScroll, { passive: true })
    motion.addEventListener('change', onMotion)
    canvas.addEventListener('contextlost', fallback)
    return () => {
      disposed = true; controller.abort(); clearTimeout(failTimer)
      cancelAnimationFrame(frame); resizeObserver?.disconnect(); observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('scroll', onScroll); motion.removeEventListener('change', onMotion)
      canvas.removeEventListener('contextlost', fallback)
      hero?.style.removeProperty('--hero-interface-opacity'); hero?.style.removeProperty('--hero-interface-y')
      replayRef.current = () => undefined
    }
  }, [onNameVisible])

  const replayLabel = language === 'zh' ? '重播粒子聚合动画' : 'Replay particle convergence animation'
  return (
    <div ref={sceneRef} className={styles.scene} data-state={state}>
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} data-evan-payne-starfield="true" />
      <div className={styles.fallback} aria-hidden="true"><span>EP</span></div>
      <button className={styles.replay} type="button" disabled={state !== 'ready'} aria-label={replayLabel} title={replayLabel} onClick={() => replayRef.current()}>
        <RotateCcw aria-hidden="true" size={18} strokeWidth={1.7} />
      </button>
    </div>
  )
}
