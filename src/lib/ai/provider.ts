// ─────────────────────────────────────────────────────────────
// Hamro Design Studio AI provider types (client-safe interface).
// All live Gemini AI calls execute server-side in /server.ts.
// ─────────────────────────────────────────────────────────────

export const DEFAULT_VISION_MODEL = 'gemini-2.5-flash'

export interface ProviderContext {
  model?: string
  zai: unknown
}
