'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import {
  buildSpaceHref,
  type LaunchRequest,
} from '@/lib/knowledge-space/launchIntent'

import {
  LaunchTransitionOverlay,
  type LaunchTransitionState,
} from './LaunchTransitionOverlay'
import { OrbitStage } from './OrbitStage'
import type { KnowledgeAtlasPageProps } from './types'

export default function KnowledgeAtlasPage({
  initialWarning,
  visualSystem,
  connections,
}: KnowledgeAtlasPageProps) {
  const { language } = useLanguage()
  const router = useRouter()
  const [transitionState, setTransitionState] =
    useState<LaunchTransitionState>({ phase: 'idle' })
  const transitionTimersRef = useRef<number[]>([])
  const launchOperationRef = useRef(0)
  const launchInProgressRef = useRef(false)
  const navigationCommittedRef = useRef(false)

  const clearTransitionTimers = useCallback(() => {
    for (const timer of transitionTimersRef.current) {
      window.clearTimeout(timer)
    }
    transitionTimersRef.current = []
  }, [])

  const beginLaunch = useCallback(
    (request: LaunchRequest) => {
      if (launchInProgressRef.current) return

      clearTransitionTimers()
      launchInProgressRef.current = true
      navigationCommittedRef.current = false
      launchOperationRef.current += 1
      setTransitionState({ phase: 'charging', request })
    },
    [clearTransitionTimers]
  )

  useEffect(() => {
    if (transitionState.phase !== 'charging') return

    const { request } = transitionState
    const operationId = launchOperationRef.current
    let handoffScheduled = false

    const scheduleHandoffAfterOrbitRelease = () => {
      if (handoffScheduled) return true
      const orbitRoot = document.querySelector('[data-atlas-orbit]')
      if (orbitRoot?.querySelector('canvas')) return false

      handoffScheduled = true
      const timer = window.setTimeout(() => {
        if (launchOperationRef.current !== operationId) return
        setTransitionState({ phase: 'handoff', request })
      }, 420)
      transitionTimersRef.current.push(timer)
      return true
    }

    if (scheduleHandoffAfterOrbitRelease()) return

    const observer = new MutationObserver(() => {
      if (scheduleHandoffAfterOrbitRelease()) observer.disconnect()
    })
    const orbitRoot = document.querySelector('[data-atlas-orbit]')
    if (orbitRoot) observer.observe(orbitRoot, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [transitionState])

  useEffect(() => {
    if (transitionState.phase !== 'handoff') return

    const { request } = transitionState
    const operationId = launchOperationRef.current
    const orbitRoot = document.querySelector('[data-atlas-orbit]')
    if (orbitRoot?.querySelector('canvas')) {
      throw new Error('Orbit canvas remained mounted at the route handoff')
    }

    const timer = window.setTimeout(() => {
      if (
        launchOperationRef.current !== operationId ||
        navigationCommittedRef.current
      ) {
        return
      }
      navigationCommittedRef.current = true
      router.push(buildSpaceHref(request))
    }, 260)
    transitionTimersRef.current.push(timer)
  }, [router, transitionState])

  useEffect(
    () => () => {
      launchOperationRef.current += 1
      launchInProgressRef.current = false
      clearTransitionTimers()
    },
    [clearTransitionTimers]
  )

  return (
    <main
      data-atlas-orbit
      data-orbit-runtime-active={transitionState.phase === 'idle'}
      className="knowledge-atlas-root min-h-screen bg-[#faf8f1] pt-16 text-neutral-950 dark:bg-[#0f0f0d] dark:text-white"
    >
      {initialWarning && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-100">
            {initialWarning}
          </p>
        </div>
      )}

      <OrbitStage
        visualSystem={visualSystem}
        connections={connections}
        language={language}
        onLaunch={beginLaunch}
        launchDisabled={transitionState.phase !== 'idle'}
        runtimeEnabled={transitionState.phase === 'idle'}
      />
      <LaunchTransitionOverlay state={transitionState} />
    </main>
  )
}
