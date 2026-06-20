'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import type { AtlasWorldScene } from '@/lib/knowledgeAtlasWorlds'

import { buildAtriumScene } from './atriumScene'
import { projectPoint } from './atlasProjection'

/**
 * Per-node projected screen state, written to the DOM overlay each motion frame.
 */
export type ProjectedNode = {
  entrySlug: string
  x: number
  y: number
  scale: number
  visible: boolean
}

/**
 * The 3D enhancement layer for the RAG atrium (slice 1: stop1 + stop2).
 *
 * Mounted ONLY when 3D is allowed (not reduced-motion / mobile / no-WebGL). The
 * canvas is `aria-hidden`; all knowledge text lives in the sibling DOM layer.
 *
 * The three locked risk mitigations (plan §4):
 *  (A) Open, wall-facing slice-1 geometry → no occlusion raycast.
 *  (B) Virtualize: only the active stop and its immediate neighbour are mounted /
 *      synced for projection. Sub-pixel moves are skipped.
 *  (C) Single source of truth: scroll is read ONCE per rAF into a smoothed
 *      `progress`, which drives BOTH the camera dolly and the DOM projection. The
 *      rAF loop runs ONLY while in motion (scrolling or flying) and is cancelled
 *      when idle.
 *
 * Intro camera: a one-time 0.8s dolly from atrium-high to the index-wall
 * mid-shot, gated by sessionStorage and skipped under reduced-motion.
 */
export function AtriumCanvas({
  worldScene,
  litEntrySlugsByStop,
  currentStopIndex,
  prefersReducedMotion,
  onWebGLUnavailable,
  onProjected,
  scrollContainerRef,
}: {
  worldScene: AtlasWorldScene
  litEntrySlugsByStop: Map<string, Set<string>>
  currentStopIndex: number
  prefersReducedMotion: boolean
  onWebGLUnavailable: () => void
  /** Called each motion frame with the projected active±1 node positions. */
  onProjected: (nodes: ProjectedNode[]) => void
  /** The scrollable DOM layer whose scroll drives `progress`. */
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
}) {
  const hostRef = useRef<HTMLDivElement>(null)

  // Live values read inside the rAF loop without re-subscribing the effect.
  const currentStopIndexRef = useRef(currentStopIndex)
  const onProjectedRef = useRef(onProjected)
  const litRef = useRef(litEntrySlugsByStop)

  useEffect(() => {
    currentStopIndexRef.current = currentStopIndex
  }, [currentStopIndex])
  useEffect(() => {
    onProjectedRef.current = onProjected
  }, [onProjected])
  useEffect(() => {
    litRef.current = litEntrySlugsByStop
  }, [litEntrySlugsByStop])

  useEffect(() => {
    const host = hostRef.current
    if (!host) {
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      onWebGLUnavailable()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.className = 'h-full w-full'
    host.appendChild(renderer.domElement)

    const built = buildAtriumScene(worldScene, litRef.current)
    const { scene, camera, stopFraming, nodeAnchorsByStop, dispose } = built

    const stops = worldScene.stops
    const lastStopIndex = Math.max(0, stops.length - 1)

    // ---- Single-source progress (C). One smoothed scroll value per frame. ----
    let targetProgress = 0 // 0..1 along the route, derived from scroll once/frame
    let smoothProgress = 0
    let introProgress = prefersReducedMotion ? 1 : 0 // 1 = intro complete

    const introKey = `atrium-intro-${worldScene.planetSlug}`
    let introPlayed = prefersReducedMotion
    try {
      if (window.sessionStorage.getItem(introKey) === 'done') {
        introPlayed = true
        introProgress = 1
      }
    } catch {
      introPlayed = true
      introProgress = 1
    }

    const desiredPosition = new THREE.Vector3()
    const desiredTarget = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()
    const introStart = new THREE.Vector3(0, 7.5, 6)

    // Snapshot of last-written DOM positions for sub-pixel skip (mitigation B).
    const lastWritten = new Map<string, { x: number; y: number }>()

    let frameId = 0
    let running = false
    let idleFrames = 0

    const readScrollProgress = () => {
      const el = scrollContainerRef.current
      if (!el) {
        return targetProgress
      }
      // The container lives in normal document flow and scrolls with the window,
      // so derive progress from how far the window has scrolled across the
      // container's own height (single source — read once per frame).
      const rect = el.getBoundingClientRect()
      const viewport = window.innerHeight || 1
      const max = el.offsetHeight - viewport
      if (max <= 0) {
        return 0
      }
      // rect.top goes from 0 (top aligned) to -max (bottom aligned).
      return THREE.MathUtils.clamp(-rect.top / max, 0, 1)
    }

    const sampleFraming = (progress: number) => {
      // Map 0..1 progress across the stop framings (linear segments).
      const scaled = progress * lastStopIndex
      const lower = Math.floor(scaled)
      const upper = Math.min(lower + 1, lastStopIndex)
      const t = scaled - lower
      const a = stopFraming.get(stops[lower]?.slug ?? '')
      const b = stopFraming.get(stops[upper]?.slug ?? '')

      if (a && b) {
        desiredPosition.lerpVectors(a.position, b.position, t)
        desiredTarget.lerpVectors(a.target, b.target, t)
      } else if (a) {
        desiredPosition.copy(a.position)
        desiredTarget.copy(a.target)
      } else {
        desiredPosition.set(0, 2.4, 1)
        desiredTarget.set(0, 2.4, -6)
      }
    }

    const projectActiveNodes = () => {
      const width = host.clientWidth || 640
      const height = host.clientHeight || 520
      const active = currentStopIndexRef.current
      const neighbours = new Set<string>()
      for (let i = active - 1; i <= active + 1; i += 1) {
        const slug = stops[i]?.slug
        if (slug) {
          neighbours.add(slug)
        }
      }

      const projected: ProjectedNode[] = []
      let movedEnough = false

      neighbours.forEach((slug) => {
        const anchors = nodeAnchorsByStop.get(slug)
        if (!anchors) {
          return
        }
        for (const anchor of anchors) {
          const p = projectPoint({
            object: anchor.object,
            camera,
            width,
            height,
            radius: 0.5,
          })
          const prev = lastWritten.get(anchor.entrySlug)
          if (
            !prev ||
            Math.abs(prev.x - p.x) >= 0.5 ||
            Math.abs(prev.y - p.y) >= 0.5
          ) {
            movedEnough = true
            lastWritten.set(anchor.entrySlug, { x: p.x, y: p.y })
          }
          projected.push({
            entrySlug: anchor.entrySlug,
            x: p.x,
            y: p.y,
            scale: p.scale,
            visible: p.visible,
          })
        }
      })

      if (movedEnough || projected.length !== lastWritten.size) {
        onProjectedRef.current(projected)
      }
    }

    const render = () => {
      // (C) Read scroll ONCE per frame.
      targetProgress = readScrollProgress()

      const prevSmooth = smoothProgress
      smoothProgress = THREE.MathUtils.lerp(smoothProgress, targetProgress, 0.12)

      if (!introPlayed && introProgress < 1) {
        // 0.8s intro: advance ~ (1/0.8) per second; assume ~16ms frames.
        introProgress = Math.min(1, introProgress + 0.02)
        if (introProgress >= 1) {
          introPlayed = true
          try {
            window.sessionStorage.setItem(introKey, 'done')
          } catch {
            // ignore storage failures
          }
        }
      }

      sampleFraming(smoothProgress)

      if (introProgress < 1) {
        const eased = 1 - Math.pow(1 - introProgress, 3)
        camera.position.lerpVectors(introStart, desiredPosition, eased)
      } else {
        camera.position.copy(desiredPosition)
      }
      lookTarget.copy(desiredTarget)
      camera.lookAt(lookTarget)

      renderer.render(scene, camera)
      projectActiveNodes()

      // Idle detection: if camera/progress stopped moving and intro is done,
      // stop the rAF loop (mitigation B/C: no rAF while idle).
      const settled =
        introProgress >= 1 &&
        Math.abs(smoothProgress - targetProgress) < 0.0005 &&
        Math.abs(smoothProgress - prevSmooth) < 0.0005

      if (settled) {
        idleFrames += 1
      } else {
        idleFrames = 0
      }

      if (idleFrames > 4) {
        running = false
        frameId = 0
        return
      }

      frameId = window.requestAnimationFrame(render)
    }

    const ensureRunning = () => {
      if (!running) {
        running = true
        idleFrames = 0
        frameId = window.requestAnimationFrame(render)
      }
    }

    const resize = () => {
      const width = host.clientWidth || 640
      const height = host.clientHeight || 520
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      lastWritten.clear()
      ensureRunning()
    }

    const handleScroll = () => {
      ensureRunning()
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', handleScroll, { passive: true })
    // Kick off at least one run so the intro dolly + initial projection happen.
    ensureRunning()

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
      running = false
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
      dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [
    onWebGLUnavailable,
    prefersReducedMotion,
    scrollContainerRef,
    worldScene,
  ])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}
