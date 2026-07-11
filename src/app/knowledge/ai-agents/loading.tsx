import styles from '@/components/knowledge-worlds/agent-research-station/agentResearch.module.css'

export default function AIAgentsWorldLoading() {
  return (
    <main data-atlas-world="ai-agents" className={styles.world}>
      <section className={styles.loadingPanel} aria-live="polite">
        <p className={styles.eyebrow}>AI Agents / Station boot</p>
        <h1>Booting the agent research station…</h1>
        <p>Connecting laboratories, trace channels, and the semantic terminal.</p>
      </section>
    </main>
  )
}
