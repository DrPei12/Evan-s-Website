'use client'

import type { LaunchIntent } from '@/lib/knowledge-space/launchIntent'

import type { SpaceHostSnapshot } from './runtime/SpaceRuntimeTypes'
import styles from './knowledgeSpace.module.css'

type LaunchContinuationOverlayProps = Readonly<{
  intent: LaunchIntent
  snapshot: SpaceHostSnapshot
  reducedMotion: boolean
  onRetry: () => void
  reloadHref: string
}>

export default function LaunchContinuationOverlay({
  intent,
  snapshot,
  reducedMotion,
  onRetry,
  reloadHref,
}: LaunchContinuationOverlayProps) {
  if (snapshot.status === 'ready' || snapshot.status === 'disposed') return null

  const recoverable = snapshot.recovery === 'retry-and-return'
  const reloadRequired = snapshot.recovery === 'reload-required'
  const target = intent.mode === 'targeted' ? intent.targetId : 'free exploration'
  const heading =
    snapshot.status === 'returning'
      ? 'Releasing Space runtime'
      : reloadRequired
        ? 'Reload required to recover Space'
        : snapshot.status === 'incompatible'
          ? 'This PC cannot start Space yet'
          : snapshot.status === 'failed'
            ? 'Space runtime unavailable'
            : 'Continuing launch handoff'

  return (
    <section
      className={styles.continuationOverlay}
      data-space-continuation={snapshot.status}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      aria-live="polite"
      aria-busy={snapshot.status === 'loading'}
    >
      <p className={styles.eyebrow}>Orbit handoff · {target}</p>
      <h2>{heading}</h2>
      <p>
        {snapshot.message ??
          'The route is ready. Waiting for the renderer-neutral runtime boundary.'}
      </p>
      {recoverable && (
        <button type="button" className={styles.secondaryAction} onClick={onRetry}>
          Retry runtime
        </button>
      )}
      {reloadRequired && (
        <a
          className={`${styles.primaryAction} ${styles.reloadAction}`}
          href={reloadHref}
        >
          Reload Space route
        </a>
      )}
    </section>
  )
}
