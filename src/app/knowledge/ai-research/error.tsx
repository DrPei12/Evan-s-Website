'use client'

import Link from 'next/link'

import styles from '@/components/knowledge-worlds/frontier-station/frontierStation.module.css'

export default function AIResearchWorldError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main data-atlas-world="ai-research" className={styles.world}>
      <section className={styles.errorPanel}>
        <p className={styles.eyebrow}>AI Research / Station recovery</p>
        <h1>The observation station lost its signal.</h1>
        <p>
          Retry the station, re-enter through Docking Ring, or continue through
          Orbit and the Judgment Map.
        </p>
        <div className={styles.errorActions}>
          <button type="button" onClick={reset}>
            Retry station
          </button>
          <Link href="/knowledge/ai-research?deck=docking-ring">
            Station entrance
          </Link>
          <Link href="/knowledge">Orbit</Link>
          <Link href="/knowledge/judgments?planet=ai-research">
            Judgment Map
          </Link>
        </div>
      </section>
    </main>
  )
}
