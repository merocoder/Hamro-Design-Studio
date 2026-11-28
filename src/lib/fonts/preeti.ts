// ─────────────────────────────────────────────────────────────
// Nepali Preeti (legacy ASCII) → Unicode Devanagari Converter
//
// Implements standard Preeti keyboard mapping, multi-character
// vowel/conjunct sequences, short-i (l -> ि) forward reordering,
// reph ({ -> र्) backward reordering, and Nepali numerals.
// ─────────────────────────────────────────────────────────────

export function containsDevanagari(text: string | undefined | null): boolean {
  if (!text) return false
  return /[\u0900-\u097F]/.test(text)
}

const MULTI_CHAR_MAP: [string, string][] = [
  ['cf]', 'ओ'],
  ['cf}', 'औ'],
  ['cf', 'आ'],
  ['O{', 'ई'],
  ['P]', 'ऐ'],
  ['c+', 'अं'],
  ['cM', 'अः'],
  ['pm', 'ऊ'],
  ['If', 'क्ष'],
  ['q\\', 'त्र्'],
  ['1\\', 'ज्ञ्'],
  ['f]', 'ो'],
  ['f}', 'ौ'],
  ['b\\', 'द्'],
  ['å', 'द्व'],
]

const SINGLE_CHAR_MAP: Record<string, string> = {
  // Vowels & modifiers
  c: 'अ',
  O: 'इ',
  p: 'उ',
  P: 'ए',
  C: 'ऋ',

  // Consonants
  s: 'क',
  v: 'ख',
  u: 'ग',
  U: 'घ',
  ª: 'ङ',
  r: 'च',
  R: 'छ',
  h: 'ज',
  em: 'झ',
  H: 'झ',
  '`': 'ञ',
  '~': 'ञ्',
  q: 'त्र',
  t: 'त',
  y: 'थ',
  b: 'द',
  w: 'ध',
  g: 'न',
  k: 'प',
  km: 'फ',
  K: 'फ',
  a: 'ब',
  e: 'भ',
  d: 'म',
  o: 'य',
  '/': 'र',
  n: 'ल',
  j: 'व',
  z: 'श',
  '\\': '्',
  if: 'ष्',
  ';': 'स',
  x: 'ह',
  '1': 'ज्ञ',
  Q: 'त्त',
  '8': 'ट',
  '9': 'ठ',
  '7': 'ड',
  '0': 'ण',
  N: 'ल्',
  M: 'ः',

  // Half consonants / common Preeti uppercase keys
  S: 'क्',
  V: 'ख्',
  G: 'न्',
  T: 'त्',
  Y: 'थ्',
  W: 'ध्',
  B: 'द्',
  A: 'ब्',
  E: 'भ्',
  D: 'म्',
  J: 'व्',
  Z: 'श्',
  ':': 'स्',
  X: 'ह्',
  L: 'ी',
  f: 'ा',
  '\'': 'ु',
  '"': 'ू',
  ']': 'े',
  '}': 'ै',
  '+': 'ं',
  F: 'ँ',
  '*': 'ँ',
  '^': 'ट',
  '&': 'ठ',
  '(': 'ढ',
  ')': 'ण',
  '4': 'ध्र',
  '=': '।',
  '.': '।',
  '|': '्र',
  '«': '्र',
  '?': 'रु',
  '¿': 'रू',
  '>': 'श्र',
  '<': '?',
  '!': '१',
  '@': '२',
  '#': '३',
  $: '४',
  '%': '५',
  '_': ')',
  '[': 'र्',
  '2': 'द्द',
  '3': 'घ',
  '5': 'छ',
  '6': 'ट',
}

// Placeholder markers for reordering passes
const IKAR_MARKER = '\uE001' // l -> ि (moves after next consonant cluster)
const REPH_MARKER = '\uE002' // { -> र् (moves before previous consonant cluster)

const CONSONANT_RE = /[\u0915-\u0939\u0958-\u095F]/
const HALANT = '\u094D'
const MATRAS = /[\u093E-\u094C\u094E\u094F\u0901-\u0903\u0962\u0963]/

const DIGIT_MAP: Record<string, string> = {
  '0': '०',
  '1': '१',
  '2': '२',
  '3': '३',
  '4': '४',
  '5': '५',
  '6': '६',
  '7': '७',
  '8': '८',
  '9': '९',
}

/**
 * Convert legacy Preeti-encoded ASCII text into standard Unicode Devanagari.
 */
export function preetiToUnicode(input: string): string {
  if (!input) return ''

  let out = ''
  let i = 0
  while (i < input.length) {
    const ch = input[i]

    // Preserve whitespace and newlines verbatim
    if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t') {
      out += ch
      i += 1
      continue
    }

    if (ch === 'l') {
      out += IKAR_MARKER
      i += 1
      continue
    }

    if (ch === '{') {
      out += REPH_MARKER
      i += 1
      continue
    }

    // Check multi-character Preeti sequences first
    let matchedMulti = false
    for (const [seq, repl] of MULTI_CHAR_MAP) {
      if (input.startsWith(seq, i)) {
        out += repl
        i += seq.length
        matchedMulti = true
        break
      }
    }
    if (matchedMulti) continue

    // Check common 2-char Preeti combinations (em=झ, km=फ, if=ष्)
    if (input.startsWith('em', i)) {
      out += 'झ'
      i += 2
      continue
    }
    if (input.startsWith('km', i)) {
      out += 'फ'
      i += 2
      continue
    }
    if (input.startsWith('if', i)) {
      out += 'ष्'
      i += 2
      continue
    }

    if (ch in SINGLE_CHAR_MAP) {
      out += SINGLE_CHAR_MAP[ch]
    } else if (ch in DIGIT_MAP) {
      out += DIGIT_MAP[ch]
    } else {
      out += ch
    }
    i += 1
  }

  // Pass 1: Move Preeti short-i (IKAR_MARKER) past the following consonant cluster
  const chars = Array.from(out)
  for (let idx = 0; idx < chars.length; idx++) {
    if (chars[idx] !== IKAR_MARKER) continue
    let target = idx + 1
    while (target < chars.length) {
      if (CONSONANT_RE.test(chars[target])) {
        target += 1
        // If followed by halant + another consonant, stay inside conjunct cluster
        if (target + 1 < chars.length && chars[target] === HALANT && CONSONANT_RE.test(chars[target + 1])) {
          target += 1
          continue
        }
        break
      } else {
        break
      }
    }
    // Insert ि right after the base consonant (before trailing matras if any? no, matras follow base, ि attaches to base)
    if (target > idx + 1) {
      chars.splice(idx, 1)
      chars.splice(target - 1, 0, '\u093F')
      idx = target - 1
    } else {
      chars[idx] = '\u093F'
    }
  }

  // Pass 2: Move Preeti reph (REPH_MARKER) before the preceding consonant cluster
  for (let idx = 0; idx < chars.length; idx++) {
    if (chars[idx] !== REPH_MARKER) continue
    let start = idx - 1
    // Walk back over matras attached to the syllable
    while (start >= 0 && MATRAS.test(chars[start])) start -= 1
    // Walk back over the consonant (and any conjunct halants before it)
    if (start >= 0 && CONSONANT_RE.test(chars[start])) {
      while (start - 2 >= 0 && chars[start - 1] === HALANT && CONSONANT_RE.test(chars[start - 2])) {
        start -= 2
      }
      chars.splice(idx, 1)
      chars.splice(start, 0, '\u0930', HALANT)
      idx += 1
    } else {
      chars.splice(idx, 1, '\u0930', HALANT)
    }
  }

  // Clean up duplicate matras/halant edge cases (e.g., ा + े -> ो, ा + ै -> औ)
  return chars
    .join('')
    .replace(/\u093E\u0947/g, '\u094B')
    .replace(/\u093E\u0948/g, '\u094C')
    .replace(/\u094D\u093E/g, '') // half-consonant + ा cancels halant in Preeti
}
