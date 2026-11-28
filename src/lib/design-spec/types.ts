// ─────────────────────────────────────────────────────────────
// DesignSpec v2 types & validation helpers for the deterministic
// design engine & design-agent pipeline.
// ─────────────────────────────────────────────────────────────

export const PALETTE_ROLES = ['background', 'surface', 'ink', 'inkSoft', 'accent', 'accentSoft'] as const
export type PaletteRole = (typeof PALETTE_ROLES)[number]
export type PaletteMood = 'warm' | 'cool' | 'neutral' | 'vibrant' | 'minimal'

export interface PaletteSpec {
  seeds: string[]
  mood: PaletteMood
  pinned?: Partial<Record<PaletteRole, string>>
}

export interface TypographySpec {
  heading?: string
  body?: string
  scale?: number
}

export type ContentRole = 'headline' | 'subline' | 'tagline' | 'body' | 'cta' | 'label'

export interface ContentSlot {
  role: ContentRole
  source: 'user-required' | 'model'
  text: string
  maxWords?: number
}

export type BlockKind =
  | 'hero'
  | 'feature-cards'
  | 'stat-row'
  | 'mockup'
  | 'timeline'
  | 'gallery'
  | 'footer'

export interface BlockNode {
  kind: BlockKind
  weight?: number
  count?: number
  content: ContentSlot[]
  overlap?: 'none' | 'backdrop'
}

export interface DesignSpec {
  version: 'v2'
  name: string
  format: { width: number; height: number }
  palette: PaletteSpec
  typography: TypographySpec
  blocks: BlockNode[]
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback
}

export function asHex(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed.split('')
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return fallback
}
