type EnvLike = Record<string, string | undefined>

export type GithubTarget = {
  owner: string
  repo: string
  path: string
}

const githubNamePattern = /^[A-Za-z0-9_.-]+$/
const allowedContentPathPattern =
  /^content\/(?:blog|projects)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*\.md)?$/

function splitCsv(value?: string) {
  return (
    value
      ?.split(',')
      .map((item) => item.trim())
      .filter(Boolean) ?? []
  )
}

export function getAllowedGithubOwner(env: EnvLike = process.env) {
  return env.GITHUB_ALLOWED_OWNER || env.GITHUB_OWNER || 'DrPei12'
}

export function getAllowedGithubRepos(env: EnvLike = process.env) {
  const configuredRepos = splitCsv(env.GITHUB_ALLOWED_REPOS)
  return configuredRepos.length > 0 ? configuredRepos : ['Evan-s-Website']
}

export function isSafeGithubName(value: unknown): value is string {
  return typeof value === 'string' && githubNamePattern.test(value)
}

export function isAllowedGithubPath(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    !value.startsWith('/') &&
    !value.includes('..') &&
    allowedContentPathPattern.test(value)
  )
}

export function isAllowedGithubTarget(
  target: GithubTarget,
  env: EnvLike = process.env
) {
  return (
    target.owner === getAllowedGithubOwner(env) &&
    getAllowedGithubRepos(env).includes(target.repo) &&
    isSafeGithubName(target.owner) &&
    isSafeGithubName(target.repo) &&
    isAllowedGithubPath(target.path)
  )
}

export function encodeGithubPath(value: string) {
  return value.split('/').map(encodeURIComponent).join('/')
}
