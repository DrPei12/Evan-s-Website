'use client'

import Link from 'next/link'

import type { LaunchIntent } from '@/lib/knowledge-space/launchIntent'

import styles from './knowledgeSpace.module.css'

export default function KnowledgeSpacePage({
  initialIntent,
  initialWarning,
}: {
  initialIntent: LaunchIntent
  initialWarning?: string
}) {
  const targetId =
    initialIntent.mode === 'targeted' ? initialIntent.targetId : undefined

  return (
    <main
      data-knowledge-space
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
      <div aria-live="polite" className={styles.initializing}>
        Initializing deep space…
      </div>
      <Link href="/knowledge" className={styles.returnLink}>
        Return to Orbit Hub
      </Link>
    </main>
  )
}
