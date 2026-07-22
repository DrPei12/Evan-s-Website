import type { ReferencePcProfile } from './gateContracts.ts'
import { isValidIso8601 } from './strictIso8601.ts'

const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,127}$/

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateReferencePcProfile(input: unknown): string[] {
  const value = input as Partial<ReferencePcProfile> | undefined
  const failures: string[] = []
  if (
    !value ||
    !text(value.deviceId) ||
    !text(value.os?.name) ||
    !text(value.os?.version) ||
    !text(value.cpu) ||
    !text(value.gpu?.adapter) ||
    !text(value.gpu?.driver) ||
    typeof value.ramGiB !== 'number' ||
    !Number.isFinite(value.ramGiB) ||
    value.ramGiB <= 0 ||
    !Number.isInteger(value.display?.widthPx) ||
    (value.display?.widthPx ?? 0) <= 0 ||
    !Number.isInteger(value.display?.heightPx) ||
    (value.display?.heightPx ?? 0) <= 0 ||
    typeof value.display?.devicePixelRatio !== 'number' ||
    !Number.isFinite(value.display.devicePixelRatio) ||
    value.display.devicePixelRatio <= 0 ||
    !text(value.powerMode) ||
    !text(value.browser?.name) ||
    !text(value.browser?.version) ||
    value.capabilities?.webgpu !== 'passed' ||
    value.capabilities?.webgl2 !== 'passed' ||
    value.inputProfile !== 'keyboard-mouse-pointer-lock' ||
    !isValidIso8601(value.runTimestamp) ||
    value.scenario !== 'candidate-s-reference-pc-full-route' ||
    !ID_PATTERN.test(value.sessionId ?? '')
  ) {
    failures.push('reference-pc-profile')
  }
  return failures
}
