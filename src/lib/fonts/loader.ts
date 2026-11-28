// ─────────────────────────────────────────────────────────────
// Hamro Design Studio on-demand font loader.
//
// Preloaded families arrive with first paint (index.html); every
// other catalog family loads lazily via ensureFontLoaded().
// Custom uploaded fonts (.ttf/.otf/.woff/.woff2) persist locally in
// localStorage (data URLs) and register via FontFace.
// ─────────────────────────────────────────────────────────────

import { FONTS, PRELOADED_FONTS } from './catalog'
import type { PageData } from '../types'

const injected = new Set<string>()
const CUSTOM_FONTS_KEY = 'hds_custom_fonts_v1'

/** css2 axis string for a family ('400;700' etc.) */
export function weightAxisFor(family: string): string {
  const entry = FONTS.find((f) => f.family === family)
  return (entry?.weights ?? '400,700').split(',').join(';')
}

function broadcastFontsLoaded() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('canvix:fonts-loaded'))
}

/**
 * Load a Google-font family on demand. No-op for preloaded families,
 * SSR, unknown families (they may be custom uploads) and repeat calls.
 */
export function ensureFontLoaded(family: string): void {
  if (typeof document === 'undefined') return
  if (!family || PRELOADED_FONTS.has(family) || injected.has(family)) return
  if (!FONTS.some((f) => f.family === family)) return
  injected.add(family)
  const id = `hds-font-${family.replace(/[^a-zA-Z0-9]/g, '-')}`
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weightAxisFor(family)}&display=swap`
  link.onload = () => {
    void document.fonts.ready.then(broadcastFontsLoaded)
  }
  document.head.appendChild(link)
}

/**
 * Ensure every font family used by a document's text elements is
 * loaded (editor open, template apply, preview mount).
 */
export function ensureDocumentFonts(pages: PageData[] | undefined): void {
  if (!pages?.length) return
  for (const page of pages) {
    for (const el of page.elements ?? []) {
      if (el.type === 'text') {
        const family = (el as { fontFamily?: string }).fontFamily
        if (family) ensureFontLoaded(family)
      }
    }
  }
}

// ── custom (uploaded) fonts ───────────────────────────────────

export interface CustomFont {
  id: string
  family: string
  url: string
  format: string
}

const customRegistered = new Map<string, Promise<void>>()

function readStoredCustomFonts(): CustomFont[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CUSTOM_FONTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CustomFont[]) : []
  } catch {
    return []
  }
}

function writeStoredCustomFonts(fonts: CustomFont[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(CUSTOM_FONTS_KEY, JSON.stringify(fonts))
  } catch {
    /* ignore storage quota limits */
  }
}

/** register an uploaded font with the document FontFace set */
export function registerCustomFont(font: CustomFont): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve()
  const existing = customRegistered.get(font.id)
  if (existing) return existing
  const p = (async () => {
    const res = await fetch(font.url)
    if (!res.ok) throw new Error(`font load failed (${res.status})`)
    const buf = await res.arrayBuffer()
    const face = new FontFace(font.family, buf, { weight: '400 700' })
    await face.load()
    document.fonts.add(face)
    broadcastFontsLoaded()
  })().catch((err) => {
    customRegistered.delete(font.id)
    throw err
  })
  customRegistered.set(font.id, p)
  return p
}

/** save an uploaded font file locally and register it immediately */
export async function saveCustomFont(file: File): Promise<CustomFont> {
  const ext = (file.name.split('.').pop() ?? 'ttf').toLowerCase()
  const family = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, ' ').trim().slice(0, 60) || 'Custom Font'
  const buf = await file.arrayBuffer()
  const mime = ext === 'woff2' ? 'font/woff2' : ext === 'woff' ? 'font/woff' : ext === 'otf' ? 'font/otf' : 'font/ttf'
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  const dataUrl = `data:${mime};base64,${btoa(binary)}`

  const font: CustomFont = {
    id: `cfont_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    family,
    url: dataUrl,
    format: ext,
  }

  const face = new FontFace(font.family, buf, { weight: '400 700' })
  await face.load()
  document.fonts.add(face)
  customRegistered.set(font.id, Promise.resolve())
  broadcastFontsLoaded()

  const list = [font, ...readStoredCustomFonts().filter((f) => f.family !== font.family)]
  writeStoredCustomFonts(list)
  return font
}

/** delete a stored custom font */
export function deleteCustomFont(id: string): void {
  const list = readStoredCustomFonts().filter((f) => f.id !== id)
  writeStoredCustomFonts(list)
  customRegistered.delete(id)
}

/** load all saved custom fonts and register them */
export async function loadCustomFonts(): Promise<CustomFont[]> {
  if (typeof window === 'undefined') return []
  const list = readStoredCustomFonts()
  await Promise.allSettled(list.map((f) => registerCustomFont(f)))
  return list
}
