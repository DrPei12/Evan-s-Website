export function deriveAssetGateFailures({ space, surface }) {
  const failures = []

  if (space?.automatedStatus !== 'passed') {
    failures.push('space-final-assets')
  }
  if (space?.humanApproval?.approved !== true) {
    failures.push('space-human-approval')
  }
  if (surface?.automatedStatus !== 'passed') {
    failures.push('surface-final-assets')
  }
  if (surface?.humanApproval?.approved !== true) {
    failures.push('surface-human-approval')
  }

  return failures
}

export function deriveAssetReadinessState(input) {
  const blockers = deriveAssetGateFailures(input)
  return {
    status: blockers.length === 0 ? 'passed' : 'blocked',
    blockers,
  }
}
