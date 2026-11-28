// ─────────────────────────────────────────────────────────────
// Hamro Design Studio offline SFX pack — maps directly to
// /public/sfx/*.wav (16 original CC0 synthesized sound effects).
// ─────────────────────────────────────────────────────────────

export type SfxCategory = 'transitions' | 'impacts' | 'ui' | 'musical'

export interface SfxDef {
  id: string
  label: string
  category: SfxCategory
  seconds: number
  hint: string
}

export const SFX_CATEGORIES: Record<SfxCategory, string> = {
  transitions: 'Transitions',
  impacts: 'Impacts',
  ui: 'UI',
  musical: 'Musical',
}

export const SFX_PACK: SfxDef[] = [
  { id: 'pop', label: 'Pop', category: 'ui', seconds: 0.25, hint: 'Crisp bubble pop' },
  { id: 'click', label: 'Soft Click', category: 'ui', seconds: 0.15, hint: 'Clean button tap' },
  { id: 'tick', label: 'Crisp Tick', category: 'ui', seconds: 0.12, hint: 'Subtle timer tick' },
  { id: 'toggle', label: 'Toggle Switch', category: 'ui', seconds: 0.2, hint: 'Smooth UI switch' },
  { id: 'camera', label: 'Camera Shutter', category: 'ui', seconds: 0.35, hint: 'Classic shutter snap' },
  { id: 'slide-in', label: 'Slide In', category: 'transitions', seconds: 0.45, hint: 'Airy slide transition' },
  { id: 'whoosh-soft', label: 'Soft Whoosh', category: 'transitions', seconds: 0.5, hint: 'Gentle air sweep' },
  { id: 'whoosh-fast', label: 'Fast Whoosh', category: 'transitions', seconds: 0.35, hint: 'Quick motion whip' },
  { id: 'swoosh-reverse', label: 'Reverse Swoosh', category: 'transitions', seconds: 0.55, hint: 'Build-up suction sweep' },
  { id: 'boom', label: 'Deep Boom', category: 'impacts', seconds: 0.9, hint: 'Sub-bass reveal hit' },
  { id: 'impact-hit', label: 'Impact Hit', category: 'impacts', seconds: 0.55, hint: 'Punchy title slam' },
  { id: 'thud', label: 'Soft Thud', category: 'impacts', seconds: 0.3, hint: 'Muted card drop' },
  { id: 'chime', label: 'Warm Chime', category: 'musical', seconds: 0.85, hint: 'Bell chord shimmer' },
  { id: 'chime-sparkle', label: 'Sparkle Chime', category: 'musical', seconds: 1.0, hint: 'Festive arpeggio sparkle' },
  { id: 'drum-kick', label: 'Drum Kick', category: 'musical', seconds: 0.35, hint: 'Tight percussive kick' },
  { id: 'hat', label: 'Hi-Hat Tap', category: 'musical', seconds: 0.2, hint: 'Crisp rhythm accent' },
]

const SFX_MAP = new Map<string, SfxDef>(SFX_PACK.map((s) => [s.id, s]))

export function isSfxId(id: unknown): id is string {
  return typeof id === 'string' && SFX_MAP.has(id)
}

export function sfxById(id: string): SfxDef | undefined {
  return SFX_MAP.get(id)
}

export function sfxUrl(id: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.endsWith('/') ? base : `${base}/`}sfx/${encodeURIComponent(id)}.wav`
}
