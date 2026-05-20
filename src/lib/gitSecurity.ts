const controlCharacterPattern = /[\u0000-\u001f\u007f]/

export const PRODUCTION_BRANCH = 'master'

export function normalizeCommitMessage(value: unknown) {
  const message =
    typeof value === 'string' && value.trim()
      ? value.trim()
      : 'Update content'

  if (message.length > 200) {
    throw new Error('Commit message is too long.')
  }

  if (controlCharacterPattern.test(message)) {
    throw new Error('Commit message contains invalid characters.')
  }

  return message
}

export function parseGitAction(value: unknown) {
  if (
    value === 'status' ||
    value === 'add' ||
    value === 'commit' ||
    value === 'push' ||
    value === 'pull' ||
    value === 'log'
  ) {
    return value
  }

  return null
}

export function isProductionBranch(value: unknown) {
  return value === PRODUCTION_BRANCH
}
