export type R0NavigationScenario = {
  id:
    | 'camera-rotation'
    | 'target-selection'
    | 'velocity-corridor'
    | 'retarget'
    | 'cancel-and-reinitialize'
  atMs: number
  input: Readonly<Record<string, string | number | boolean>>
}

export const R0_NAVIGATION_SCENARIOS: readonly R0NavigationScenario[] = [
  {
    id: 'camera-rotation',
    atMs: 0,
    input: {
      from: 'cluster-alpha',
      to: 'cluster-delta',
      coneFov0: 8,
      coneFov: 20,
      coneFoveate: 0.02,
    },
  },
  {
    id: 'target-selection',
    atMs: 1_000,
    input: {
      targetId: 'rag',
      requiresHeaderPrefetch: true,
      requiresRootPrefetch: true,
    },
  },
  {
    id: 'velocity-corridor',
    atMs: 2_000,
    input: {
      speedMetersPerSecond: 1_200,
      direction: 'cluster-alpha-to-delta',
      etaSeconds: 4,
    },
  },
  {
    id: 'retarget',
    atMs: 3_000,
    input: {
      fromTargetId: 'rag',
      toTargetId: 'agents',
      requiresQueueReorder: true,
    },
  },
  {
    id: 'cancel-and-reinitialize',
    atMs: 4_000,
    input: {
      cancelDeadlineMs: 500,
      staleByteLimit: 1_048_576,
      requiresFreshRenderer: true,
    },
  },
]
