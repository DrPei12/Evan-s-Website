'use client'

import Link from 'next/link'

import styles from '@/components/knowledge-worlds/agent-research-station/agentResearch.module.css'

export default function AIAgentsWorldError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main data-atlas-world="ai-agents" className={styles.world}>
      <section className={styles.errorPanel}>
        <p className={styles.eyebrow}>AI Agents / Station recovery</p>
        <h1>The trace channel stopped responding.</h1>
        <p>
          Retry the station, return to Mission Control, or continue through
          Orbit and the Judgment Map.
        </p>
        <div className={styles.errorActions}>
          <button type="button" onClick={reset}>
            Retry station
          </button>
          <Link href="/knowledge/ai-agents?lab=mission-control">
            Mission Control
          </Link>
          <Link href="/knowledge">Orbit</Link>
          <Link href="/knowledge/judgments?planet=ai-agents">
            Judgment Map
          </Link>
        </div>
      </section>
    </main>
  )
}
