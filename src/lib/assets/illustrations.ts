// ─────────────────────────────────────────────────────────────
// Hamro Design Studio offline flat-art SVG illustration pack —
// bundled across business, people, nature, tech, abstract, festive.
// ─────────────────────────────────────────────────────────────

export type IllustrationPack = 'business' | 'people' | 'nature' | 'tech' | 'abstract' | 'festive'

export interface IllustrationDef {
  id: string
  name: string
  pack: IllustrationPack
  tags: string[]
  svg: string
}

export const ILLUSTRATION_PACKS: { id: IllustrationPack; label: string }[] = [
  { id: 'festive', label: 'Festive & Nepal' },
  { id: 'business', label: 'Business' },
  { id: 'people', label: 'People' },
  { id: 'nature', label: 'Nature' },
  { id: 'tech', label: 'Tech' },
  { id: 'abstract', label: 'Abstract' },
]

export const ILLUSTRATIONS: IllustrationDef[] = [
  {
    id: 'himalayan-sunrise',
    name: 'Himalayan Sunrise',
    pack: 'nature',
    tags: ['nepal', 'mountain', 'everest', 'sun', 'nature'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#17152B"/><circle cx="120" cy="96" r="42" fill="#F59E0B"/><path d="M16 196 L88 86 L142 162 L176 112 L226 196 Z" fill="#7047C6"/><path d="M88 86 L68 118 L86 112 L102 122 L114 114 Z" fill="#FFFFFF"/><path d="M176 112 L158 138 L176 132 L192 140 Z" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'tihar-diya-glow',
    name: 'Tihar Diya Glow',
    pack: 'festive',
    tags: ['tihar', 'deepawali', 'diya', 'lamp', 'dashain', 'festive'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#230C18"/><circle cx="120" cy="86" r="46" fill="#F59E0B" opacity="0.22"/><path d="M120 44 C138 72 138 96 120 112 C102 96 102 72 120 44 Z" fill="#FBBF24"/><path d="M120 64 C130 80 130 94 120 104 C110 94 110 80 120 64 Z" fill="#FEF3C7"/><path d="M52 126 C52 166 82 186 120 186 C158 186 188 166 188 126 Z" fill="#B45309"/><ellipse cx="120" cy="126" rx="68" ry="12" fill="#F59E0B"/></svg>`,
  },
  {
    id: 'prayer-flags',
    name: 'Himalayan Prayer Flags',
    pack: 'festive',
    tags: ['nepal', 'buddha', 'losar', 'festive', 'flags'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#0F172A"/><path d="M20 72 Q120 118 220 68" stroke="#CBD5E1" stroke-width="3" fill="none"/><rect x="36" y="76" width="28" height="36" rx="3" fill="#2563EB" transform="rotate(8 50 94)"/><rect x="70" y="86" width="28" height="36" rx="3" fill="#F8FAFC" transform="rotate(4 84 104)"/><rect x="106" y="90" width="28" height="36" rx="3" fill="#DC2626"/><rect x="142" y="86" width="28" height="36" rx="3" fill="#16A34A" transform="rotate(-4 156 104)"/><rect x="176" y="76" width="28" height="36" rx="3" fill="#EAB308" transform="rotate(-8 190 94)"/><circle cx="120" cy="166" r="24" fill="#7047C6" opacity="0.8"/></svg>`,
  },
  {
    id: 'mandala-badge',
    name: 'Festive Mandala Crest',
    pack: 'festive',
    tags: ['mandala', 'wedding', 'dashain', 'festive', 'gold'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#1C102B"/><circle cx="120" cy="120" r="76" fill="none" stroke="#F59E0B" stroke-width="4" stroke-dasharray="10 6"/><circle cx="120" cy="120" r="56" fill="#7047C6" opacity="0.35" stroke="#FBBF24" stroke-width="3"/><polygon points="120,44 142,98 196,120 142,142 120,196 98,142 44,120 98,98" fill="#F59E0B" opacity="0.85"/><circle cx="120" cy="120" r="22" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'growth-chart',
    name: 'Growth Analytics',
    pack: 'business',
    tags: ['chart', 'marketing', 'growth', 'startup', 'business'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#111827"/><rect x="44" y="132" width="32" height="60" rx="6" fill="#4C1D95"/><rect x="88" y="102" width="32" height="90" rx="6" fill="#7047C6"/><rect x="132" y="74" width="32" height="118" rx="6" fill="#8B5CF6"/><rect x="176" y="48" width="32" height="144" rx="6" fill="#22D3EE"/><path d="M46 116 L104 82 L148 58 L194 34" stroke="#FBBF24" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
  },
  {
    id: 'creative-studio',
    name: 'Design Canvas Desk',
    pack: 'business',
    tags: ['design', 'workspace', 'creative', 'studio', 'laptop'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#17152B"/><rect x="38" y="48" width="164" height="112" rx="14" fill="#272445" stroke="#7047C6" stroke-width="4"/><rect x="54" y="66" width="84" height="58" rx="8" fill="#7047C6"/><circle cx="164" cy="88" r="18" fill="#F59E0B"/><rect x="54" y="134" width="132" height="10" rx="5" fill="#475569"/><rect x="78" y="172" width="84" height="12" rx="6" fill="#94A3B8"/></svg>`,
  },
  {
    id: 'team-collab',
    name: 'Team Collaboration',
    pack: 'people',
    tags: ['team', 'people', 'avatars', 'group', 'community'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#131626"/><circle cx="80" cy="86" r="24" fill="#A78BFA"/><path d="M42 162 C42 132 118 132 118 162 Z" fill="#7047C6"/><circle cx="160" cy="86" r="24" fill="#38BDF8"/><path d="M122 162 C122 132 198 132 198 162 Z" fill="#0284C7"/><circle cx="120" cy="108" r="28" fill="#FBBF24"/><path d="M74 192 C74 152 166 152 166 192 Z" fill="#F59E0B"/></svg>`,
  },
  {
    id: 'rocket-launch',
    name: 'Rocket Launch',
    pack: 'tech',
    tags: ['launch', 'tech', 'startup', 'fast', 'gaming'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#0F172A"/><path d="M120 32 C152 62 158 112 146 154 L94 154 C82 112 88 62 120 32 Z" fill="#F8FAFC"/><circle cx="120" cy="96" r="18" fill="#7047C6"/><path d="M94 128 L66 156 L94 154 Z" fill="#EF4444"/><path d="M146 128 L174 156 L146 154 Z" fill="#EF4444"/><path d="M104 156 L120 202 L136 156 Z" fill="#F59E0B"/></svg>`,
  },
  {
    id: 'gaming-esports-crest',
    name: 'Esports Neon Crest',
    pack: 'tech',
    tags: ['gaming', 'esports', 'tournament', 'shield', 'freefire'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#0B0F1A"/><path d="M120 26 L194 56 L186 140 C180 176 152 202 120 214 C88 202 60 176 54 140 L46 56 Z" fill="#1E1B4B" stroke="#F97316" stroke-width="6"/><polygon points="120,62 154,120 128,120 144,174 88,112 114,112" fill="#FACC15"/></svg>`,
  },
  {
    id: 'abstract-orbit',
    name: 'Geometric Orbit',
    pack: 'abstract',
    tags: ['abstract', 'modern', 'shapes', 'poster', 'gradient'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#17152B"/><circle cx="120" cy="120" r="70" fill="none" stroke="#7047C6" stroke-width="14"/><circle cx="156" cy="84" r="32" fill="#22D3EE" opacity="0.85"/><rect x="46" y="132" width="68" height="68" rx="18" fill="#F59E0B" opacity="0.9"/></svg>`,
  },
  {
    id: 'abstract-waves',
    name: 'Violet Ribbon Waves',
    pack: 'abstract',
    tags: ['abstract', 'waves', 'background', 'accent'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#1E1B4B"/><path d="M0 150 Q60 90 120 140 T240 120 L240 240 L0 240 Z" fill="#7047C6"/><path d="M0 180 Q75 130 150 175 T240 160 L240 240 L0 240 Z" fill="#A78BFA" opacity="0.65"/><circle cx="176" cy="64" r="24" fill="#F472B6"/></svg>`,
  },
  {
    id: 'leaf-botanical',
    name: 'Botanical Leaves',
    pack: 'nature',
    tags: ['leaf', 'eco', 'organic', 'nature', 'green'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#06281E"/><path d="M58 186 C58 106 118 54 188 54 C188 124 138 186 58 186 Z" fill="#10B981"/><path d="M58 186 L168 74" stroke="#ECFDF5" stroke-width="5" stroke-linecap="round"/><path d="M98 146 L98 110 M126 118 L126 88 M116 128 L152 128" stroke="#ECFDF5" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
]
