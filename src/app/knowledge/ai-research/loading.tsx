import styles from '@/components/knowledge-worlds/frontier-station/frontierStation.module.css'

export default function AIResearchWorldLoading() {
  return (
    <main data-atlas-world="ai-research" className={styles.world}>
      <section className={styles.loadingPanel} aria-live="polite">
        <p className={styles.eyebrow}>AI Research / Station link</p>
        <h1>Aligning the orbital observation station…</h1>
        <p>Loading deck telemetry, frontier signals, and the semantic radar.</p>
      </section>
    </main>
  )
}
