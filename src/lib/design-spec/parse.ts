// ─────────────────────────────────────────────────────────────
// DesignSpec v2 tolerant JSON parser & structural normalizer.
// ─────────────────────────────────────────────────────────────

import {
  PALETTE_ROLES,
  asHex,
  asString,
  clamp,
  type BlockKind,
  type BlockNode,
  type ContentRole,
  type ContentSlot,
  type DesignSpec,
  type PaletteMood,
  type PaletteRole,
} from './types'

const VALID_MOODS = new Set<PaletteMood>(['warm', 'cool', 'neutral', 'vibrant', 'minimal'])
const VALID_ROLES = new Set<ContentRole>(['headline', 'subline', 'tagline', 'body', 'cta', 'label'])
const VALID_KINDS = new Set<BlockKind>([
  'hero',
  'feature-cards',
  'stat-row',
  'mockup',
  'timeline',
  'gallery',
  'footer',
])

export type ParseSpecResult =
  | { ok: true; spec: DesignSpec }
  | { ok: false; error: string }

function extractJson(raw: string): unknown | null {
  const cleaned = raw.replace(/```(?:json)?/gi, '').trim()
  const first = cleaned.indexOf('{')
  const last = cleaned.lastIndexOf('}')
  if (first === -1 || last <= first) return null
  try {
    return JSON.parse(cleaned.slice(first, last + 1)) as unknown
  } catch {
    return null
  }
}

export function parseSpecResponse(raw: string): ParseSpecResult {
  const parsed = extractJson(raw)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Model output was not a JSON object.' }
  }
  const obj = parsed as Record<string, unknown>

  const formatRaw = (obj.format && typeof obj.format === 'object' ? obj.format : {}) as Record<string, unknown>
  const width = Math.round(clamp(Number(formatRaw.width) || 1080, 200, 4096))
  const height = Math.round(clamp(Number(formatRaw.height) || 1080, 200, 4096))

  const palRaw = (obj.palette && typeof obj.palette === 'object' ? obj.palette : {}) as Record<string, unknown>
  const moodRaw = asString(palRaw.mood, 'neutral').toLowerCase() as PaletteMood
  const mood: PaletteMood = VALID_MOODS.has(moodRaw) ? moodRaw : 'neutral'
  const seeds = Array.isArray(palRaw.seeds)
    ? palRaw.seeds.map((s) => asHex(s, '')).filter(Boolean)
    : []

  const pinned: Partial<Record<PaletteRole, string>> = {}
  if (palRaw.pinned && typeof palRaw.pinned === 'object') {
    for (const role of PALETTE_ROLES) {
      const hex = asHex((palRaw.pinned as Record<string, unknown>)[role], '')
      if (hex) pinned[role] = hex
    }
  }

  const typoRaw = (obj.typography && typeof obj.typography === 'object' ? obj.typography : {}) as Record<string, unknown>
  const typography = {
    ...(asString(typoRaw.heading) ? { heading: asString(typoRaw.heading) } : {}),
    ...(asString(typoRaw.body) ? { body: asString(typoRaw.body) } : {}),
    scale: clamp(Number(typoRaw.scale) || 1.25, 1.05, 1.8),
  }

  if (!Array.isArray(obj.blocks) || obj.blocks.length === 0) {
    return { ok: false, error: 'DesignSpec must contain a non-empty blocks array.' }
  }

  const blocks: BlockNode[] = []
  for (const rawBlock of obj.blocks) {
    if (!rawBlock || typeof rawBlock !== 'object') continue
    const b = rawBlock as Record<string, unknown>
    const kindRaw = asString(b.kind, 'hero') as BlockKind
    if (!VALID_KINDS.has(kindRaw)) {
      return { ok: false, error: `Unknown block kind "${kindRaw}".` }
    }
    const contentRaw = Array.isArray(b.content) ? b.content : []
    const content: ContentSlot[] = []
    for (const rawSlot of contentRaw) {
      if (!rawSlot || typeof rawSlot !== 'object') continue
      const s = rawSlot as Record<string, unknown>
      const roleRaw = asString(s.role, 'body') as ContentRole
      const role: ContentRole = VALID_ROLES.has(roleRaw) ? roleRaw : 'body'
      const text = typeof s.text === 'string' ? s.text : String(s.text ?? '')
      if (!text.trim()) continue
      content.push({
        role,
        source: s.source === 'user-required' ? 'user-required' : 'model',
        text,
        ...(Number.isFinite(Number(s.maxWords)) ? { maxWords: Number(s.maxWords) } : {}),
      })
    }
    blocks.push({
      kind: kindRaw,
      weight: clamp(Number(b.weight) || 1, 0.2, 4),
      ...(Number.isFinite(Number(b.count)) ? { count: Math.max(1, Math.round(Number(b.count))) } : {}),
      content,
      overlap: b.overlap === 'backdrop' ? 'backdrop' : 'none',
    })
  }

  if (!blocks.length) {
    return { ok: false, error: 'DesignSpec contained no valid blocks.' }
  }

  return {
    ok: true,
    spec: {
      version: 'v2',
      name: asString(obj.name, 'HDS Design'),
      format: { width, height },
      palette: {
        seeds,
        mood,
        ...(Object.keys(pinned).length ? { pinned } : {}),
      },
      typography,
      blocks,
    },
  }
}
