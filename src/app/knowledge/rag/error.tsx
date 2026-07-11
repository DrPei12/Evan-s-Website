'use client'

import Link from 'next/link'

import styles from '@/components/knowledge-worlds/library-atrium/libraryAtrium.module.css'

export default function RAGWorldError({ reset }: { reset: () => void }) {
  return (
    <main data-atlas-world="rag" className={styles.world}>
      <section className={styles.errorPanel}>
        <p className={styles.eyebrow}>Library recovery</p>
        <h1>The Library Atrium paused unexpectedly.</h1>
        <p>
          Retry the room, return to Entry Hall, or continue through the semantic
          catalog and Judgment Map.
        </p>
        <div className={styles.errorActions}>
          <button type="button" onClick={reset}>
            Retry
          </button>
          <Link href="/knowledge/rag?stop=entry-hall">Entry Hall</Link>
          <Link href="/knowledge">Orbit</Link>
          <Link href="/knowledge/judgments?planet=rag">Judgment Map</Link>
        </div>
      </section>
    </main>
  )
}
