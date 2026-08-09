export type StreamingPriorityInput = Readonly<{
  projectedPixels: number
  centerWeight: number
  velocityAlignment: number
  targetWeight: number
  etaSeconds: number
}>

const FINITE_FIELDS = [
  'projectedPixels',
  'centerWeight',
  'velocityAlignment',
  'targetWeight',
  'etaSeconds',
] as const satisfies readonly (keyof StreamingPriorityInput)[]

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function scoreStreamingPage(input: StreamingPriorityInput): number {
  for (const field of FINITE_FIELDS) {
    if (!Number.isFinite(input[field])) {
      throw new RangeError(`${field} must be finite.`)
    }
  }
  if (input.etaSeconds < 0) {
    throw new RangeError('etaSeconds must be non-negative.')
  }

  const center = 0.4 + clamp01(input.centerWeight) * 0.6
  const velocity = 1 + clamp01(input.velocityAlignment) * 0.75
  const target = 1 + clamp01(input.targetWeight) * 2
  const eta = 1 + clamp01((30 - input.etaSeconds) / 30)
  const score =
    Math.max(0, input.projectedPixels) * center * velocity * target * eta

  if (!Number.isFinite(score)) {
    throw new RangeError('Streaming priority score must be finite.')
  }
  return score
}
