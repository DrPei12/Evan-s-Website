'use client'

import type { SpaceHostSnapshot } from './runtime/SpaceRuntimeTypes'

import styles from './knowledgeSpace.module.css'

type KnowledgeSpaceHudProps = Readonly<{
  snapshot: SpaceHostSnapshot
  onRetry: () => void
  onReturn: () => void
  reloadHref: string
}>

const statusLabels: Record<SpaceHostSnapshot['status'], string> = {
  idle: 'Idle',
  loading: 'Loading',
  ready: 'Ready',
  incompatible: 'Incompatible',
  failed: 'Unavailable',
  returning: 'Returning',
  disposed: 'Disposed',
}

export default function KnowledgeSpaceHud({
  snapshot,
  onRetry,
  onReturn,
  reloadHref,
}: KnowledgeSpaceHudProps) {
  const target = snapshot.selectedTargetId ?? snapshot.launchTargetId ?? 'None'
  const canRetry = snapshot.recovery === 'retry-and-return'
  const reloadRequired = snapshot.recovery === 'reload-required'
  const returnDisabled =
    snapshot.status === 'returning' || snapshot.status === 'disposed'

  return (
    <aside className={styles.hud} aria-label="Space flight status">
      {snapshot.adapterKind === 'test' && (
        <p className={styles.testAdapterNotice} role="status">
          TEST ADAPTER · NO 3D OUTPUT
        </p>
      )}

      <dl className={styles.telemetry}>
        <div>
          <dt>Speed</dt>
          <dd>{snapshot.speedMetersPerSecond.toFixed(1)} m/s</dd>
        </div>
        <div>
          <dt>Control</dt>
          <dd>{snapshot.controlMode}</dd>
        </div>
        <div>
          <dt>Autopilot</dt>
          <dd>{snapshot.autopilotPhase ?? 'Inactive'}</dd>
        </div>
        <div>
          <dt>Target</dt>
          <dd>{target}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{statusLabels[snapshot.status]}</dd>
        </div>
      </dl>

      {snapshot.message && (
        <p className={styles.runtimeMessage} role="status">
          {snapshot.message}
        </p>
      )}

      <div className={styles.hudActions}>
        {reloadRequired ? (
          <div className={styles.reloadRecovery} role="alert">
            <p>
              Runtime cleanup could not be confirmed. Reload this Space route
              before retrying or returning.
            </p>
            <a
              className={`${styles.primaryAction} ${styles.reloadAction}`}
              href={reloadHref}
            >
              Reload Space route
            </a>
          </div>
        ) : (
          <>
            {canRetry && (
              <button
                type="button"
                className={styles.secondaryAction}
                onClick={onRetry}
              >
                Retry runtime
              </button>
            )}
            <button
              type="button"
              className={styles.primaryAction}
              disabled={returnDisabled}
              onClick={onReturn}
            >
          {snapshot.status === 'returning'
            ? 'Cleaning up…'
            : 'Return to Orbit Hub'}
            </button>
          </>
        )}
      </div>
    </aside>
  )
}
