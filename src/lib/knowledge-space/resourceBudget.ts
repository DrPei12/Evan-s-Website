export type GlobalResourceBudget = Readonly<{
  sceneProfile: 'full-quality'
  gpuBytes: number
  decodedCpuBytes: number
  inFlightBytes: number
  maxConcurrentRequests: number
}>

export const REFERENCE_PC_BUDGET: GlobalResourceBudget = Object.freeze({
  sceneProfile: 'full-quality',
  gpuBytes: 536_870_912,
  decodedCpuBytes: 805_306_368,
  inFlightBytes: 67_108_864,
  maxConcurrentRequests: 6,
})
