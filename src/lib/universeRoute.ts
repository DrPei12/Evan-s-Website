export const UNIVERSE_PATH = '/Universe'

/** Keep legacy query parameters; the browser carries the fragment. */
export function getUniverseRedirectPath(raw: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams()
  for (const [key, values] of Object.entries(raw)) {
    if (values === undefined) continue
    for (const value of Array.isArray(values) ? values : [values]) params.append(key, value)
  }
  const query = params.toString()
  return query ? UNIVERSE_PATH + '?' + query : UNIVERSE_PATH
}

const MAX_SCENE_HASH_LENGTH = 512

/** Accept scene IDs only. Actual object lookup stays in the player catalog. */
export function parseUniverseSceneHash(value: unknown): string | null {
  if (value === '') return ''
  if (
    typeof value !== 'string' ||
    value[0] !== '#' ||
    value.length > MAX_SCENE_HASH_LENGTH
  ) {
    return null
  }

  const segments = value.slice(1).replace(/^\//, '').split('/')
  if (segments.length > 2) return null
  try {
    for (const segment of segments) {
      const decoded = decodeURIComponent(segment)
      if (
        !decoded ||
        decoded === '.' ||
        decoded === '..' ||
        Array.from(decoded).some((char) => {
          const code = char.charCodeAt(0)
          return code < 32 || (code >= 127 && code <= 159) || char === '/' || char === '\\' || char === '?' || char === '#'
        })
      ) {
        return null
      }
    }
  } catch {
    return null
  }
  return value.startsWith('#/') ? '#' + value.slice(2) : value
}
