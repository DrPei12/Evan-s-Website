const REQUIRED_ALIGNMENT_KINDS = [
  'ground',
  'slope',
  'step',
  'wall',
  'research-beacon',
  'return-beacon',
  'interaction-proxy',
  'world-state-mechanism',
] as const

function finiteNonnegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)] ?? 0
}

export function deriveMovementLedger(input: unknown) {
  const value = input as Record<string, unknown> | undefined
  const samples = Array.isArray(value?.samples) ? value.samples : []
  const failures: string[] = []
  if (
    value?.expectedDurationMs !== 90_000 ||
    samples.length === 0 ||
    samples.some((sample, index) => {
      const row = sample as Record<string, unknown>
      return (
        row.sampleIndex !== index ||
        !finiteNonnegative(row.atMs) ||
        typeof row.grounded !== 'boolean' ||
        typeof row.fallThrough !== 'boolean' ||
        typeof row.boundaryEscape !== 'boolean' ||
        !finiteNonnegative(row.hardStuckDurationMs) ||
        !finiteNonnegative(row.positionJumpM) ||
        !['none', 'spawn', 'recovery', 'unexplained'].includes(
          row.positionJumpClassification as string,
        ) ||
        typeof row.rapidTurnBlankFrame !== 'boolean'
      )
    }) ||
    (samples.at(-1) as Record<string, unknown> | undefined)?.atMs !== 90_000
  ) {
    failures.push('surface-movement-ledger')
  }
  return {
    failures,
    metrics: {
      fallThroughCount: samples.filter(
        (sample) => (sample as Record<string, unknown>).fallThrough === true,
      ).length,
      unintendedBoundaryEscapeCount: samples.filter(
        (sample) => (sample as Record<string, unknown>).boundaryEscape === true,
      ).length,
      hardStuckIntervalsOver500Ms: samples.filter(
        (sample) =>
          ((sample as Record<string, unknown>).hardStuckDurationMs as number) >
          500,
      ).length,
      unexplainedPositionJumpsOver075M: samples.filter((sample) => {
        const row = sample as Record<string, unknown>
        return (
          (row.positionJumpM as number) > 0.75 &&
          row.positionJumpClassification === 'unexplained'
        )
      }).length,
      rapidTurnBlankRenderedFrames: samples.filter(
        (sample) =>
          (sample as Record<string, unknown>).rapidTurnBlankFrame === true,
      ).length,
    },
  }
}

export function deriveInteractionLedger(input: unknown) {
  const value = input as Record<string, unknown> | undefined
  const attempts = Array.isArray(value?.activationAttempts)
    ? value.activationAttempts
    : []
  const transitions = Array.isArray(value?.stateTransitions)
    ? value.stateTransitions
    : []
  const acceptance = value?.acceptance as Record<string, unknown> | undefined
  const failures: string[] = []
  const acknowledgements: number[] = []
  for (const attempt of attempts) {
    const row = attempt as Record<string, unknown>
    if (
      typeof row.intended !== 'boolean' ||
      typeof row.activated !== 'boolean' ||
      typeof row.explicitActivateInput !== 'boolean' ||
      !finiteNonnegative(row.inputAtMs) ||
      !finiteNonnegative(row.acknowledgementAtMs) ||
      (row.acknowledgementAtMs as number) < (row.inputAtMs as number)
    ) {
      failures.push('surface-interaction-ledger')
    } else if (row.intended && row.activated) {
      acknowledgements.push(
        (row.acknowledgementAtMs as number) - (row.inputAtMs as number),
      )
    }
  }
  const intended = attempts.filter(
    (attempt) => (attempt as Record<string, unknown>).intended === true,
  )
  const intendedSucceeded = intended.filter(
    (attempt) => (attempt as Record<string, unknown>).activated === true,
  )
  const transitionIds = transitions.map(
    (transition) => (transition as Record<string, unknown>).transitionId,
  )
  if (
    attempts.length === 0 ||
    intended.length === 0 ||
    transitions.length === 0 ||
    transitionIds.some((id) => typeof id !== 'string' || id.length === 0) ||
    !acceptance ||
    [
      'proximityCueObserved',
      'focusAcquired',
      'routeBlockedBeforeActivation',
      'routeTraversableAfterActivation',
      'persistentStateRecovered',
      'deliberateSurfaceExitReset',
      'returnBeaconActivated',
      'spaceSurfaceSpaceLifecycleCompleted',
    ].some((key) => typeof acceptance[key] !== 'boolean')
  ) {
    failures.push('surface-interaction-ledger')
  }
  return {
    failures: [...new Set(failures)],
    metrics: {
      intendedActivationSuccessRate:
        intended.length === 0 ? 0 : intendedSucceeded.length / intended.length,
      falseActivationCount: attempts.filter((attempt) => {
        const row = attempt as Record<string, unknown>
        return !row.intended && row.activated
      }).length,
      duplicateStateTransitionCount:
        transitionIds.length - new Set(transitionIds).size,
      pcInteractionAcknowledgementP95Ms: p95(acknowledgements),
      proximityCueObserved: acceptance?.proximityCueObserved === true,
      focusAcquired: acceptance?.focusAcquired === true,
      routeBlockedBeforeActivation:
        acceptance?.routeBlockedBeforeActivation === true,
      routeTraversableAfterActivation:
        acceptance?.routeTraversableAfterActivation === true,
      persistentStateRecovered: acceptance?.persistentStateRecovered === true,
      deliberateSurfaceExitReset:
        acceptance?.deliberateSurfaceExitReset === true,
      returnBeaconActivated: acceptance?.returnBeaconActivated === true,
      spaceSurfaceSpaceLifecycleCompleted:
        acceptance?.spaceSurfaceSpaceLifecycleCompleted === true,
    },
  }
}

export function deriveAlignmentCheckpoints(input: unknown) {
  const value = input as Record<string, unknown> | undefined
  const checkpoints = Array.isArray(value?.checkpoints)
    ? value.checkpoints
    : []
  const kinds = new Set(
    checkpoints.map(
      (checkpoint) => (checkpoint as Record<string, unknown>).kind,
    ),
  )
  const invalid = checkpoints.some((checkpoint) => {
    const row = checkpoint as Record<string, unknown>
    return (
      typeof row.id !== 'string' ||
      row.id.length === 0 ||
      typeof row.kind !== 'string' ||
      !finiteNonnegative(row.errorM)
    )
  })
  const failures =
    checkpoints.length === 0 ||
    invalid ||
    REQUIRED_ALIGNMENT_KINDS.some((kind) => !kinds.has(kind))
      ? ['surface-alignment-checkpoints']
      : []
  return {
    failures,
    metrics: {
      proxyToSourceAlignmentErrorMax: Math.max(
        0,
        ...checkpoints.map(
          (checkpoint) =>
            ((checkpoint as Record<string, unknown>).errorM as number) || 0,
        ),
      ),
    },
  }
}
