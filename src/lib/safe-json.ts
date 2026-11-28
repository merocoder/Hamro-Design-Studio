export interface SafeJsonResult<T> {
  ok: boolean
  status: number
  data: T | null
  error?: string
}

const DEFAULT_UNAVAILABLE_MSG =
  'This AI feature requires the backend server and is not available on static hosting.'

/**
 * Safely parse a fetch Response that is expected to return JSON.
 * Prevents raw `Unexpected token '<'` SyntaxErrors when a static host
 * (e.g. GitHub Pages) returns an HTML 404/SPA fallback for `/api/*` routes.
 */
export async function readJsonSafe<T = Record<string, unknown>>(
  res: Response,
  unavailableMessage: string = DEFAULT_UNAVAILABLE_MSG,
): Promise<SafeJsonResult<T>> {
  let raw = ''
  try {
    raw = await res.text()
  } catch {
    return { ok: false, status: res.status, data: null, error: unavailableMessage }
  }

  const trimmed = raw.trim()
  if (!trimmed || trimmed.startsWith('<')) {
    return { ok: false, status: res.status, data: null, error: unavailableMessage }
  }

  try {
    const parsed = JSON.parse(trimmed) as T & { error?: string; detail?: string }
    const errMsg =
      typeof parsed === 'object' && parsed !== null
        ? parsed.detail || parsed.error
        : undefined
    return {
      ok: res.ok,
      status: res.status,
      data: parsed,
      ...(res.ok ? {} : { error: errMsg || unavailableMessage }),
    }
  } catch {
    return { ok: false, status: res.status, data: null, error: unavailableMessage }
  }
}
