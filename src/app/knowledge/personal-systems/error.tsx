'use client'

import Link from 'next/link'
import styles from '@/components/knowledge-worlds/personal-ruins/personalRuins.module.css'

export default function PersonalSystemsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main data-atlas-world="personal-systems" className={styles.world}><section className={styles.errorPanel}><p className={styles.eyebrow}>Personal Systems / Recovery</p><h1>Sonar lost the ruins.</h1><p>The semantic route remains available while the descent recalibrates.</p><div className={styles.errorActions}><button type="button" onClick={reset}>Retry sonar</button><Link href="/knowledge/personal-systems?depth=surface-gate">Surface Gate</Link><Link href="/knowledge">Orbit</Link><Link href="/knowledge/judgments?planet=personal-systems">Judgment Map</Link></div></section></main>
}

