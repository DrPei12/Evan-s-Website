'use client'

import Link from 'next/link'
import styles from '@/components/knowledge-worlds/developer-greenhouse/developerGreenhouse.module.css'

export default function DeveloperToolsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main data-atlas-world="developer-tools" className={styles.world}>
      <section className={styles.errorPanel}>
        <p className={styles.eyebrow}>Developer Tools / Greenhouse recovery</p>
        <h1>The greenhouse control system paused.</h1>
        <p>Retry cultivation, return to Seed Bench, or continue through Orbit and the Judgment Map.</p>
        <div className={styles.errorActions}>
          <button type="button" onClick={reset}>Retry greenhouse</button>
          <Link href="/knowledge/developer-tools?zone=seed-bench">Seed Bench</Link>
          <Link href="/knowledge">Orbit</Link>
          <Link href="/knowledge/judgments?planet=developer-tools">Judgment Map</Link>
        </div>
      </section>
    </main>
  )
}
