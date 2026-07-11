import styles from '@/components/knowledge-worlds/library-atrium/libraryAtrium.module.css'

export default function RAGWorldLoading() {
  return (
    <main data-atlas-world="rag" className={styles.world}>
      <section className={styles.loadingPanel} aria-live="polite">
        <p className={styles.eyebrow}>Knowledge systems</p>
        <h1>Loading the Library Atrium…</h1>
        <p>Opening the catalog, evidence stacks, and memory dome.</p>
      </section>
    </main>
  )
}
