// ─────────────────────────────────────────────────────────────
// Hamro Design Studio offline vector icon pack — recolourable
// 100×100 SVG path icons for posters, UI, badges, school,
// gaming, Nepali culture, and social media graphics.
// ─────────────────────────────────────────────────────────────

export interface IconDef {
  id: string
  name: string
  tags: string[]
  /** SVG path `d` in a 0..100 coordinate box */
  d: string
}

export const ICON_PACK: IconDef[] = [
  { id: 'star', name: 'Star', tags: ['rating', 'favorite', 'award', 'spark'], d: 'M50 8 L61 36 L91 38 L67 57 L75 88 L50 70 L25 88 L33 57 L9 38 L39 36 Z' },
  { id: 'heart', name: 'Heart', tags: ['love', 'like', 'wedding', 'valentine'], d: 'M50 85 C25 68 10 52 10 34 C10 20 21 12 33 12 C42 12 48 18 50 24 C52 18 58 12 67 12 C79 12 90 20 90 34 C90 52 75 68 50 85 Z' },
  { id: 'check', name: 'Check', tags: ['tick', 'done', 'verified', 'success'], d: 'M18 52 L40 74 L84 26' },
  { id: 'check-circle', name: 'Verified', tags: ['badge', 'success', 'approve'], d: 'M50 10 A40 40 0 1 0 50 90 A40 40 0 1 0 50 10 M32 50 L45 63 L70 37' },
  { id: 'arrow-right', name: 'Arrow Right', tags: ['next', 'direction', 'cta'], d: 'M16 50 L84 50 M58 24 L84 50 L58 76' },
  { id: 'arrow-left', name: 'Arrow Left', tags: ['back', 'previous', 'direction'], d: 'M84 50 L16 50 M42 24 L16 50 L42 76' },
  { id: 'arrow-up', name: 'Arrow Up', tags: ['upload', 'top', 'growth'], d: 'M50 84 L50 16 M24 42 L50 16 L76 42' },
  { id: 'arrow-down', name: 'Arrow Down', tags: ['download', 'scroll', 'below'], d: 'M50 16 L50 84 M24 58 L50 84 L76 58' },
  { id: 'sparkle', name: 'Sparkle', tags: ['magic', 'ai', 'festive', 'glow'], d: 'M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z' },
  { id: 'crown', name: 'Crown', tags: ['king', 'queen', 'gaming', 'winner', 'vip'], d: 'M14 74 L14 32 L34 50 L50 22 L66 50 L86 32 L86 74 Z M14 82 L86 82' },
  { id: 'trophy', name: 'Trophy', tags: ['award', 'tournament', 'esports', 'school'], d: 'M30 16 L70 16 L70 42 C70 55 61 64 50 64 C39 64 30 55 30 42 Z M30 24 L16 24 L16 38 C16 45 22 48 30 48 M70 24 L84 24 L84 38 C84 45 78 48 70 48 M50 64 L50 82 M32 82 L68 82' },
  { id: 'shield', name: 'Shield', tags: ['security', 'guild', 'esports', 'clan'], d: 'M50 10 L84 22 L84 50 C84 71 68 84 50 90 C32 84 16 71 16 50 L16 22 Z' },
  { id: 'flame', name: 'Flame', tags: ['fire', 'hot', 'trending', 'freefire', 'gaming'], d: 'M52 10 C68 28 80 42 80 60 C80 77 67 90 50 90 C33 90 20 77 20 60 C20 46 29 34 36 28 C36 39 42 45 48 45 C44 33 48 20 52 10 Z' },
  { id: 'bolt', name: 'Lightning', tags: ['flash', 'fast', 'power', 'sale', 'energy'], d: 'M56 10 L22 54 L48 54 L42 90 L78 44 L52 44 Z' },
  { id: 'sun', name: 'Sun', tags: ['morning', 'nepal', 'warm', 'light'], d: 'M50 30 A20 20 0 1 0 50 70 A20 20 0 1 0 50 30 M50 8 L50 20 M50 80 L50 92 M8 50 L20 50 M80 50 L92 50 M20 20 L29 29 M71 71 L80 80 M80 20 L71 29 M29 71 L20 80' },
  { id: 'moon', name: 'Crescent Moon', tags: ['night', 'eid', 'ramadan', 'festival'], d: 'M64 14 C40 16 24 34 24 54 C24 75 41 90 64 90 C73 90 80 87 86 82 C70 82 56 70 56 52 C56 35 66 22 78 17 C73 15 69 14 64 14 Z' },
  { id: 'mountain', name: 'Himalaya Peaks', tags: ['nepal', 'everest', 'travel', 'nature'], d: 'M8 80 L38 28 L56 58 L68 38 L92 80 Z M30 42 L38 48 L46 42' },
  { id: 'temple', name: 'Pagoda Temple', tags: ['nepal', 'kathmandu', 'heritage', 'culture'], d: 'M14 42 L50 18 L86 42 Z M22 58 L50 38 L78 58 Z M30 58 L30 84 M70 58 L70 84 M20 84 L80 84 M44 84 L44 68 L56 68 L56 84' },
  { id: 'diya', name: 'Tihar Diya', tags: ['tihar', 'deepawali', 'lamp', 'festival'], d: 'M50 18 C58 30 58 40 50 46 C42 40 42 30 50 18 Z M18 54 C18 72 32 82 50 82 C68 82 82 72 82 54 Z' },
  { id: 'flower', name: 'Marigold Lotus', tags: ['dashain', 'tihar', 'puja', 'wedding', 'flower'], d: 'M50 14 C60 28 60 44 50 54 C40 44 40 28 50 14 Z M20 34 C36 34 46 42 50 54 C36 56 24 48 20 34 Z M80 34 C64 34 54 42 50 54 C64 56 76 48 80 34 Z M24 72 C34 58 42 54 50 54 C44 68 34 76 24 72 Z M76 72 C66 58 58 54 50 54 C56 68 66 76 76 72 Z M20 84 L80 84' },
  { id: 'graduation', name: 'Graduation Cap', tags: ['school', 'college', 'education', 'admission', 'certificate'], d: 'M10 42 L50 22 L90 42 L50 62 Z M26 50 L26 70 C26 78 74 78 74 70 L74 50 M86 44 L86 72' },
  { id: 'book', name: 'Open Book', tags: ['school', 'study', 'library', 'notice'], d: 'M12 24 C26 20 40 22 50 30 C60 22 74 20 88 24 L88 76 C74 72 60 74 50 82 C40 74 26 72 12 76 Z M50 30 L50 82' },
  { id: 'award', name: 'Medal Ribbon', tags: ['certificate', 'prize', 'winner', 'school'], d: 'M50 14 A24 24 0 1 0 50 62 A24 24 0 1 0 50 14 M36 58 L30 88 L50 78 L70 88 L64 58' },
  { id: 'megaphone', name: 'Announcement', tags: ['notice', 'promo', 'sale', 'offer', 'marketing'], d: 'M16 42 L42 42 L74 20 L74 76 L42 56 L16 56 Z M30 56 L36 82 L48 82 L42 56' },
  { id: 'tag', name: 'Discount Tag', tags: ['sale', 'offer', 'price', 'shop', 'promo'], d: 'M18 18 L52 18 L86 52 L52 86 L18 52 Z M34 34 A4 4 0 1 0 34 35' },
  { id: 'cart', name: 'Shopping Cart', tags: ['ecommerce', 'shop', 'store', 'buy'], d: 'M12 20 L26 20 L36 66 L80 66 L88 32 L30 32 M40 80 A5 5 0 1 0 40 81 M72 80 A5 5 0 1 0 72 81' },
  { id: 'phone', name: 'Phone', tags: ['call', 'contact', 'business', 'card'], d: 'M24 18 L38 18 L44 36 L34 44 C40 56 48 64 60 70 L68 60 L86 66 L86 80 C86 86 78 88 72 88 C38 86 16 64 14 30 C14 24 18 18 24 18 Z' },
  { id: 'mail', name: 'Email Envelope', tags: ['contact', 'message', 'invite', 'business'], d: 'M14 26 L86 26 L86 74 L14 74 Z M14 26 L50 54 L86 26' },
  { id: 'location', name: 'Location Pin', tags: ['map', 'address', 'kathmandu', 'pokhara', 'venue'], d: 'M50 12 C34 12 22 24 22 40 C22 60 50 88 50 88 C50 88 78 60 78 40 C78 24 66 12 50 12 Z M50 32 A8 8 0 1 0 50 48 A8 8 0 1 0 50 32' },
  { id: 'calendar', name: 'Calendar Date', tags: ['event', 'schedule', 'routine', 'exam', 'wedding'], d: 'M16 24 L84 24 L84 84 L16 84 Z M16 40 L84 40 M34 14 L34 28 M66 14 L66 28' },
  { id: 'clock', name: 'Clock Time', tags: ['schedule', 'hours', 'routine', 'deadline'], d: 'M50 12 A38 38 0 1 0 50 88 A38 38 0 1 0 50 12 M50 28 L50 50 L66 60' },
  { id: 'gamepad', name: 'Gaming Controller', tags: ['gaming', 'esports', 'youtube', 'stream'], d: 'M22 36 L78 36 C86 36 90 50 86 70 C84 78 76 80 70 72 L62 62 L38 62 L30 72 C24 80 16 78 14 70 C10 50 14 36 22 36 Z M30 48 L42 48 M36 42 L36 54 M68 45 A2 2 0 1 0 68 46 M76 52 A2 2 0 1 0 76 53' },
  { id: 'crosshair', name: 'Target Scope', tags: ['gaming', 'fps', 'freefire', 'aim', 'esports'], d: 'M50 18 A32 32 0 1 0 50 82 A32 32 0 1 0 50 18 M50 8 L50 28 M50 72 L50 92 M8 50 L28 50 M72 50 L92 50' },
  { id: 'play', name: 'Play Video', tags: ['youtube', 'thumbnail', 'music', 'video'], d: 'M28 18 L82 50 L28 82 Z' },
  { id: 'camera', name: 'Camera', tags: ['photo', 'photography', 'studio', 'wedding'], d: 'M14 30 L32 30 L38 18 L62 18 L68 30 L86 30 L86 80 L14 80 Z M50 40 A14 14 0 1 0 50 68 A14 14 0 1 0 50 40' },
  { id: 'music', name: 'Music Note', tags: ['song', 'concert', 'festive', 'audio'], d: 'M36 74 L36 24 L80 16 L80 66 M26 74 A10 8 0 1 0 36 74 M70 66 A10 8 0 1 0 80 66' },
  { id: 'coffee', name: 'Cafe Cup', tags: ['coffee', 'tea', 'chiya', 'cafe', 'menu'], d: 'M20 42 L72 42 L68 78 L24 78 Z M72 48 C84 48 84 66 70 66 M14 86 L78 86 M36 24 L36 32 M52 20 L52 32' },
  { id: 'utensils', name: 'Restaurant Menu', tags: ['food', 'momo', 'thakali', 'menu', 'restaurant'], d: 'M28 14 L28 86 M20 14 L20 40 C20 48 36 48 36 40 L36 14 M68 14 L68 86 M68 14 C80 22 80 46 68 54' },
  { id: 'user', name: 'Profile User', tags: ['person', 'avatar', 'account', 'resume'], d: 'M50 18 A16 16 0 1 0 50 50 A16 16 0 1 0 50 18 M20 84 C20 66 34 58 50 58 C66 58 80 66 80 84' },
  { id: 'globe', name: 'Globe Web', tags: ['website', 'world', 'online', 'link'], d: 'M50 12 A38 38 0 1 0 50 88 A38 38 0 1 0 50 12 M14 50 L86 50 M50 12 C62 24 62 76 50 88 C38 76 38 24 50 12' },
  { id: 'sparkles-wand', name: 'Magic Wand', tags: ['design', 'creative', 'edit', 'ai'], d: 'M18 82 L68 32 M58 22 L78 42 M28 18 L28 32 M21 25 L35 25 M76 62 L76 76 M69 69 L83 69' },
]

export function searchIcons(query: string, limit = 100): IconDef[] {
  const q = query.trim().toLowerCase()
  if (!q) return ICON_PACK.slice(0, limit)
  return ICON_PACK.filter(
    (icon) =>
      icon.name.toLowerCase().includes(q) ||
      icon.id.toLowerCase().includes(q) ||
      icon.tags.some((t) => t.toLowerCase().includes(q)),
  ).slice(0, limit)
}
