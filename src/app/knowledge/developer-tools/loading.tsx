import styles from '@/components/knowledge-worlds/developer-greenhouse/developerGreenhouse.module.css'

export default function DeveloperToolsLoading() {
  return (
    <main data-atlas-world="developer-tools" className={styles.world}>
      <section className={styles.loadingPanel} aria-live="polite">
        <p className={styles.eyebrow}>Developer Tools / Greenhouse preparation</p>
        <h1>Preparing the artificial greenhouse…</h1>
        <p>Checking cultivation zones, specimen health, and the field guide.</p>
      </section>
    </main>
  )
}
