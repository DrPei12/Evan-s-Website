'use client'

import { useRouter } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { usePrefersReducedMotion } from '@/components/knowledge-atlas/usePrefersReducedMotion'
import {
  buildSpaceHref,
  type LaunchIntent,
} from '@/lib/knowledge-space/launchIntent'
import { evaluateRuntimeCompatibility } from '@/lib/knowledge-space/runtime/compatibility'
import { probeRuntimeFeatures } from '@/lib/knowledge-space/runtime/compatibilityProbe'
import { RuntimeOwnershipGuard } from '@/lib/knowledge-space/runtime/RuntimeOwnershipGuard'

import KnowledgeSpaceHud from './KnowledgeSpaceHud'
import LaunchContinuationOverlay from './LaunchContinuationOverlay'
import styles from './knowledgeSpace.module.css'
import { SpaceHostController } from './runtime/SpaceHostController'
import {
  createSpaceRuntimeMount,
  type SpaceRuntimeFactory,
  type SpaceRuntimePreflight,
} from './runtime/SpaceRuntimeTypes'

const runBrowserRuntimePreflight: SpaceRuntimePreflight = () =>
  evaluateRuntimeCompatibility(probeRuntimeFeatures)
const browserRuntimeOwnership = new RuntimeOwnershipGuard()

export type KnowledgeSpacePageProps = Readonly<{
  initialIntent: LaunchIntent
  initialWarning?: string
  runtimeFactory?: SpaceRuntimeFactory | null
  runtimePreflight?: SpaceRuntimePreflight
}>

export default function KnowledgeSpacePage({
  initialIntent,
  initialWarning,
  runtimeFactory = null,
  runtimePreflight = runBrowserRuntimePreflight,
}: KnowledgeSpacePageProps) {
  const router = useRouter()
  const reducedMotion = usePrefersReducedMotion()
  const runtimeMountRef = useRef<HTMLDivElement>(null)
  const cleanupGenerationRef = useRef(0)
  const [controller] = useState(
    () =>
      new SpaceHostController({
        initialIntent,
        runtimeFactory,
        preflight: runtimeFactory === null ? null : runtimePreflight,
        runtimeOwnership:
          runtimeFactory === null ? null : browserRuntimeOwnership,
        navigateToOrbit: () => router.push('/knowledge'),
      })
  )
  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot
  )
  const targetId =
    initialIntent.mode === 'targeted' ? initialIntent.targetId : undefined
  const reloadHref = buildSpaceHref(
    initialIntent.mode === 'targeted'
      ? { mode: 'targeted', targetId: initialIntent.targetId }
      : { mode: 'explore' }
  )

  useEffect(() => {
    controller.setReducedMotion(reducedMotion)
  }, [controller, reducedMotion])

  useEffect(() => {
    const host = runtimeMountRef.current
    if (!host) return
    if (controller.getSnapshot().status === 'idle') {
      controller.setRuntimeMount(createSpaceRuntimeMount(host))
    }
    cleanupGenerationRef.current += 1
    void controller.start()
    return () => {
      const cleanupGeneration = ++cleanupGenerationRef.current
      queueMicrotask(() => {
        if (cleanupGenerationRef.current === cleanupGeneration) {
          void controller.dispose()
        }
      })
    }
  }, [controller])

  const handleRetry = useCallback(() => {
    void controller.retry()
  }, [controller])

  const handleReturn = useCallback(async () => {
    await controller.returnToOrbit()
  }, [controller])

  return (
    <main
      data-knowledge-space
      data-space-runtime={snapshot.status}
      data-space-recovery={snapshot.recovery}
      data-launch-version={initialIntent.version}
      data-launch-mode={initialIntent.mode}
      data-launch-target={targetId}
      data-launch-autopilot={initialIntent.autopilot}
      className={styles.spaceRoot}
    >
      <h1 className="sr-only">Space Scene</h1>
      {initialWarning && (
        <p role="status" className={styles.warning}>
          {initialWarning}
        </p>
      )}
      <div
        ref={runtimeMountRef}
        className={styles.runtimeMount}
        data-space-runtime-mount
        aria-hidden
      />
      <LaunchContinuationOverlay
        intent={initialIntent}
        snapshot={snapshot}
        reducedMotion={reducedMotion}
        onRetry={handleRetry}
        reloadHref={reloadHref}
      />
      <KnowledgeSpaceHud
        snapshot={snapshot}
        onRetry={handleRetry}
        onReturn={() => void handleReturn()}
        reloadHref={reloadHref}
      />
    </main>
  )
}
