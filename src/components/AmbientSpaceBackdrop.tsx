'use client'

import { useEffect, useRef } from 'react'

interface StarNode {
  galRad: number
  galAngle: number
  spreadX: number
  spreadY: number
  size: number
  alpha: number
  phase: number
  warm: boolean
}

/**
 * Real-time Flowing Silk Interference Wave & Volumetric Light Backdrop (Zero "tadpole" dots):
 * - Layer 1: Soft, slow-drifting volumetric gradient aurora meshes (obsidian cool-gold in dark; warm pearl-silver in light)
 * - Layer 2: 18-strand phase-shifted optical silk interference ribbon wave (macOS / Apple Pro fluid silk aesthetic)
 *            that ripples continuously and bends gracefully around the cursor
 * - Layer 3: Pure crisp pinpoint starlight (no tails) that softly materializes into a rotating spiral galaxy ONLY over [data-galaxy-stage]
 */
export default function AmbientSpaceBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0
    let paused = false
    let heroFade = 0
    let galaxyMix = 0
    let ptrX = -9999
    let ptrY = -9999
    let curPtrX = width * 0.5
    let curPtrY = height * 0.5
    let ptrActive = 0
    let scrollY = window.scrollY

    // Pure pinpoint galaxy stars (no tails — only appear cleanly when Universe section is in view)
    const STAR_COUNT = width < 768 ? 140 : 260
    const stars: StarNode[] = Array.from({ length: STAR_COUNT }, (_, i) => {
      const arm = i % 2
      const galRad = Math.pow(Math.random(), 0.72) * 0.92 + 0.05
      return {
        galRad,
        galAngle: arm * Math.PI + galRad * 4.7 + (Math.random() - 0.5) * 0.45,
        spreadX: (Math.random() - 0.5) * 26 * (1 - galRad * 0.4),
        spreadY: (Math.random() - 0.5) * 16 * (1 - galRad * 0.4),
        size: 0.65 + Math.random() * 1.15,
        alpha: 0.25 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.68,
      }
    })

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const onPointerMove = (e: PointerEvent) => {
      ptrX = e.clientX
      ptrY = e.clientY
      ptrActive = 1
    }
    const onPointerLeave = () => {
      ptrActive = 0
    }
    const onVisibility = () => {
      paused = document.hidden
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)

    let t = 0
    let lastNow = performance.now()

    function frame(now: number) {
      rafId = requestAnimationFrame(frame)
      if (paused) return

      const dt = Math.min((now - lastNow) / 1000, 0.05)
      lastNow = now
      t += dt
      scrollY = window.scrollY

      if (ptrActive > 0.01) {
        curPtrX += (ptrX - curPtrX) * 0.07
        curPtrY += (ptrY - curPtrY) * 0.07
      }

      const heroEl = document.querySelector('[data-evan-hero]')
      let targetHeroFade = 1
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect()
        targetHeroFade = Math.max(0, Math.min(1, 1 - (rect.bottom - height * 0.22) / (height * 0.72)))
      }
      heroFade += (targetHeroFade - heroFade) * 0.08

      const galEl = document.querySelector('[data-galaxy-stage]')
      let targetGal = 0
      if (galEl) {
        const r = galEl.getBoundingClientRect()
        const dist = Math.abs(r.top + r.height * 0.5 - height * 0.5)
        const inf = Math.max(0, 1 - dist / (height * 0.68))
        targetGal = inf * inf * (3 - 2 * inf)
      }
      galaxyMix += (targetGal - galaxyMix) * 0.055

      ctx!.clearRect(0, 0, width, height)
      if (heroFade < 0.01) return

      const isDark = document.documentElement.classList.contains('dark')
      const masterOp = heroFade

      // Layer 1: Large, velvety volumetric aurora fluid mesh (elegant in both dark & light!)
      const blobs = isDark
        ? [
            {
              x: width * (0.20 + 0.16 * Math.sin(t * 0.22)),
              y: height * (0.28 + 0.14 * Math.cos(t * 0.18)),
              r: Math.min(width, height) * 0.58,
              c: `rgba(116, 162, 240, ${0.09 * masterOp})`,
            },
            {
              x: width * (0.80 + 0.14 * Math.cos(t * 0.19)),
              y: height * (0.64 + 0.15 * Math.sin(t * 0.24)),
              r: Math.min(width, height) * 0.54,
              c: `rgba(226, 200, 150, ${0.075 * masterOp})`,
            },
            {
              x: width * (0.50 + 0.18 * Math.sin(t * 0.14 + 1.5)),
              y: height * (0.82 + 0.10 * Math.cos(t * 0.20)),
              r: Math.min(width, height) * 0.46,
              c: `rgba(145, 185, 245, ${0.055 * masterOp})`,
            },
          ]
        : [
            {
              x: width * (0.22 + 0.15 * Math.sin(t * 0.20)),
              y: height * (0.30 + 0.14 * Math.cos(t * 0.17)),
              r: Math.min(width, height) * 0.58,
              c: `rgba(180, 152, 108, ${0.075 * masterOp})`,
            },
            {
              x: width * (0.78 + 0.14 * Math.cos(t * 0.18)),
              y: height * (0.66 + 0.14 * Math.sin(t * 0.21)),
              r: Math.min(width, height) * 0.55,
              c: `rgba(130, 156, 198, ${0.068 * masterOp})`,
            },
          ]

      for (const b of blobs) {
        const g = ctx!.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
        g.addColorStop(0, b.c)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx!.fillStyle = g
        ctx!.beginPath()
        ctx!.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx!.fill()
      }

      // Layer 2: Multi-strand Flowing Optical Silk Interference Wave (2 cohesive silk ribbons of 9 strands each)
      const silkFade = (1 - galaxyMix * 0.72) * masterOp
      if (silkFade > 0.01) {
        const steps = width < 768 ? 36 : 64
        const groups = [
          { yCenter: 0.34, amp: 58, freq: 0.0021, speed: 0.52, warm: false },
          { yCenter: 0.72, amp: 52, freq: 0.0018, speed: -0.44, warm: true },
        ]

        for (const grp of groups) {
          const strands = 9
          for (let k = 0; k < strands; k++) {
            const norm = (k / (strands - 1)) - 0.5 // -0.5 .. +0.5
            const centerWeight = 1 - Math.abs(norm) * 1.45
            const phaseOffset = k * 0.22
            const ySpread = norm * 96

            ctx!.beginPath()
            for (let s = 0; s <= steps; s++) {
              const frac = s / steps
              const x = frac * width
              const wave1 = Math.sin(x * grp.freq + t * grp.speed + phaseOffset) * grp.amp
              const wave2 = Math.cos(x * grp.freq * 1.75 - t * grp.speed * 0.62 + phaseOffset * 0.7) * (grp.amp * 0.38)
              const envelope = Math.sin(frac * Math.PI) // pinches gracefully toward viewport edges
              let y = grp.yCenter * height + (wave1 + wave2 + ySpread) * (0.45 + 0.55 * envelope) - (scrollY * 0.05) % 160

              if (ptrActive > 0.01) {
                const dx = x - curPtrX
                const dy = y - curPtrY
                const dSq = dx * dx + dy * dy
                if (dSq < 62500) {
                  const pull = Math.pow(1 - Math.sqrt(dSq) / 250, 2) * 44
                  y += (dy >= 0 ? 1 : -1) * pull
                }
              }

              if (s === 0) ctx!.moveTo(x, y)
              else ctx!.lineTo(x, y)
            }

            const grad = ctx!.createLinearGradient(0, 0, width, 0)
            const rgb = isDark
              ? grp.warm ? '226, 200, 150' : '192, 218, 255'
              : grp.warm ? '146, 110, 56' : '74, 96, 134'
            const peakAlpha = (isDark ? 0.15 : 0.10) * Math.max(0.25, centerWeight) * silkFade
            grad.addColorStop(0, `rgba(${rgb}, 0)`)
            grad.addColorStop(0.18, `rgba(${rgb}, ${peakAlpha * 0.65})`)
            grad.addColorStop(0.5, `rgba(${rgb}, ${peakAlpha})`)
            grad.addColorStop(0.82, `rgba(${rgb}, ${peakAlpha * 0.65})`)
            grad.addColorStop(1, `rgba(${rgb}, 0)`)
            ctx!.strokeStyle = grad
            ctx!.lineWidth = isDark ? (0.75 + Math.max(0, centerWeight) * 0.55) : (0.65 + Math.max(0, centerWeight) * 0.4)
            ctx!.stroke()
          }
        }
      }

      // Layer 3: Crisp pinpoint spiral galaxy ONLY over Universe stage (zero tadpoles!)
      if (galaxyMix > 0.02) {
        const cx = width * 0.5
        const cy = height * 0.5
        const galScale = Math.min(width, height) * 0.44
        const galSpin = t * 0.24

        if (isDark) {
          const gg = ctx!.createRadialGradient(cx, cy, 4, cx, cy, galScale * 0.9)
          gg.addColorStop(0, `rgba(226, 200, 150, ${0.12 * galaxyMix})`)
          gg.addColorStop(0.45, `rgba(165, 204, 255, ${0.06 * galaxyMix})`)
          gg.addColorStop(1, 'rgba(0,0,0,0)')
          ctx!.fillStyle = gg
          ctx!.beginPath()
          ctx!.arc(cx, cy, galScale * 0.9, 0, Math.PI * 2)
          ctx!.fill()
        }

        for (const st of stars) {
          const ang = st.galAngle + galSpin * (1.3 - st.galRad * 0.65)
          const gx = cx + Math.cos(ang) * st.galRad * galScale + st.spreadX
          const gy = cy + Math.sin(ang) * st.galRad * galScale * 0.44 + st.spreadY
          const a = st.alpha * (0.72 + 0.28 * Math.sin(t * 2.0 + st.phase)) * galaxyMix * (isDark ? 0.95 : 0.48)
          const rgb = isDark
            ? st.warm ? '226, 200, 150' : '216, 232, 255'
            : st.warm ? '138, 100, 40' : '58, 78, 114'
          ctx!.fillStyle = `rgba(${rgb}, ${a})`
          ctx!.beginPath()
          ctx!.arc(gx, gy, st.size, 0, Math.PI * 2)
          ctx!.fill()
        }
      }
    }

    rafId = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ambient-space-canvas"
    />
  )
}
