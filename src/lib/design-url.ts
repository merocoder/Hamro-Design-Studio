'use client'

/**
 * Clean, shareable design URLs (base-path aware for root and GitHub Pages subpaths).
 *
 *   <base>design/<id>   → canonical design URL
 *   <base>?design=<id>  → query-param deep link
 *   <base>?d=<id>       → short query-param form
 */

export const DESIGN_ID_RE = /^[a-zA-Z0-9_-]{5,40}$/

function basePrefix(): string {
  const raw = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/'
  return raw.endsWith('/') ? raw : `${raw}/`
}

function stripBase(pathname: string): string {
  const prefix = basePrefix()
  if (prefix !== '/' && pathname.startsWith(prefix)) {
    return `/${pathname.slice(prefix.length)}`
  }
  return pathname
}

/** Canonical path for a design id. */
export function designPath(id: string): string {
  return `${basePrefix()}design/${id}`
}

/** Absolute share URL for a design id (origin + canonical path). */
export function designShareUrl(id: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}${designPath(id)}`
}

/** Replace the address bar without touching history (SPA — popstate is not routed). */
export function replaceUrl(path: string): void {
  if (typeof window === 'undefined') return
  try {
    const resolved = path === '/' ? basePrefix() : path.startsWith('/') && !path.startsWith(basePrefix()) ? `${basePrefix()}${path.slice(1)}` : path
    if (window.location.pathname !== resolved || window.location.search) {
      window.history.replaceState(null, '', resolved)
    }
  } catch {
    /* SSR / security-context guard */
  }
}

/**
 * Read the design id the URL points at, whichever shape it takes.
 * Path form wins over query form; returns null when no design is referenced.
 */
export function readDesignIdFromLocation(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const rel = stripBase(window.location.pathname)
    const m = rel.match(/^\/design\/([a-zA-Z0-9_-]{5,40})\/?$/)
    if (m) return m[1]
    const params = new URLSearchParams(window.location.search)
    const q = params.get('design') ?? params.get('d')
    if (q && DESIGN_ID_RE.test(q)) return q
  } catch {
    /* SSR guard */
  }
  return null
}

/** True when the URL is a /design/<id> path (vs. a legacy query link). */
export function isDesignPath(): boolean {
  if (typeof window === 'undefined') return false
  return /^\/design\/[a-zA-Z0-9_-]{5,40}\/?$/.test(stripBase(window.location.pathname))
}
