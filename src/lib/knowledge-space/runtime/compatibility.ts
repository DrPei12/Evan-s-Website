export type RuntimeFeatureSnapshot = Readonly<{
  browser: boolean
  keyboard: boolean
  mouse: boolean
  pointerLock: boolean
  canvas: boolean
  requestAnimationFrame: boolean
  webgpu: boolean
  webgl2: boolean
  reducedMotion: boolean
}>

export type RuntimeFeatureProbe = () => RuntimeFeatureSnapshot

export type RuntimeCompatibilityStatus =
  | 'supported'
  | 'degraded'
  | 'incompatible'

export type RuntimeNavigationMode =
  | 'standard'
  | 'reduced-motion'
  | 'non-locking'

export type RuntimeCompatibilityReport = Readonly<{
  status: RuntimeCompatibilityStatus
  navigation: RuntimeNavigationMode
  graphics: Readonly<{
    webgpu: boolean
    webgl2: boolean
  }>
  reasons: readonly string[]
}>

export function evaluateRuntimeCompatibility(
  probe: RuntimeFeatureProbe
): RuntimeCompatibilityReport {
  const features = probe()
  const incompatibleReasons: string[] = []
  const degradedReasons: string[] = []

  if (!features.browser) {
    incompatibleReasons.push('A desktop browser environment is required.')
  }
  if (!features.keyboard || !features.mouse) {
    incompatibleReasons.push('Keyboard and mouse input are required.')
  }
  if (!features.canvas) {
    incompatibleReasons.push('Canvas support is required for the space view.')
  }
  if (!features.requestAnimationFrame) {
    incompatibleReasons.push(
      'Animation frame scheduling is required for runtime updates.'
    )
  }
  if (!features.webgpu && !features.webgl2) {
    incompatibleReasons.push('WebGPU or WebGL2 graphics support is required.')
  }

  if (!features.pointerLock) {
    degradedReasons.push(
      'Pointer lock is unavailable; navigation will use a non-locking input mode.'
    )
  }
  if (features.reducedMotion) {
    degradedReasons.push(
      'Reduced motion is enabled; navigation will avoid continuous camera motion.'
    )
  }

  const status: RuntimeCompatibilityStatus =
    incompatibleReasons.length > 0
      ? 'incompatible'
      : degradedReasons.length > 0
        ? 'degraded'
        : 'supported'
  const navigation: RuntimeNavigationMode = features.reducedMotion
    ? 'reduced-motion'
    : features.pointerLock
      ? 'standard'
      : 'non-locking'
  const reasons =
    incompatibleReasons.length + degradedReasons.length > 0
      ? [...incompatibleReasons, ...degradedReasons]
      : ['Required desktop browser capabilities are available.']

  return Object.freeze({
    status,
    navigation,
    graphics: Object.freeze({
      webgpu: features.webgpu,
      webgl2: features.webgl2,
    }),
    reasons: Object.freeze(reasons),
  })
}
