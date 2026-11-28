// ─────────────────────────────────────────────────────────────
// Hamro Design Studio — Nepali Festivals & Cultural Templates
// Category: 'festival'
// All text layers keep letterSpacing: 0 for Devanagari glyphs.
// ─────────────────────────────────────────────────────────────

import type { TemplateDef } from './helpers'
import { tx, sh, ln, st, gr } from './helpers'

export const COLLECTION_NEPALI_FESTIVALS: TemplateDef[] = [
  // 1 ── Dashain Wishes (1080×1080)
  {
    slug: 'nepali-dashain-wishes',
    name: 'Dashain Wishes (विजया दशमी)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#B91C1C',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#7F1D1D', to: '#450A0A', angle: 145 },
        elements: [
          sh('rect', { x: 40, y: 40, width: 1000, height: 1000, fill: 'transparent', stroke: '#F59E0B', strokeWidth: 4, cornerRadius: 24 }),
          sh('rect', { x: 58, y: 58, width: 964, height: 964, fill: 'transparent', stroke: '#FCD34D', strokeWidth: 1.5, cornerRadius: 18 }),
          gr('badge', { x: 455, y: 95, width: 170, height: 170, fill: '#F59E0B' }),
          st('🌺', { x: 500, y: 138, width: 80, height: 80, fontSize: 64 }),
          tx({ x: 100, y: 295, width: 880, height: 60, text: 'VIJAYA DASHAMI WISHES', fontFamily: 'Poppins', bold: true, fontSize: 28, letterSpacing: 4, fill: '#FDE68A', align: 'center' }),
          tx({ x: 90, y: 365, width: 900, height: 120, text: 'शुभ विजया दशमी', fontFamily: 'Yatra One', fontSize: 94, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          ln({ x: 340, y: 505, width: 400, height: 0, stroke: '#F59E0B', strokeWidth: 3 }),
          sh('rect', { x: 160, y: 550, width: 760, height: 220, fill: '#5C0F0F', stroke: '#F59E0B', strokeWidth: 1.5, cornerRadius: 20 }),
          tx({ x: 190, y: 585, width: 700, height: 160, text: 'नवदुर्गा भवानीले यहाँ र यहाँको परिवारमा\nसुख, शान्ति, समृद्धि र सुस्वास्थ्य प्रदान गरून्।', fontFamily: 'Noto Sans Devanagari', fontSize: 34, lineHeight: 1.45, letterSpacing: 0, fill: '#FEF3C7', align: 'center' }),
          tx({ x: 120, y: 840, width: 840, height: 56, text: 'Happy Dashain · हार्दिक मंगलमय शुभकामना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 30, letterSpacing: 0, fill: '#FCD34D', align: 'center' }),
          tx({ x: 180, y: 920, width: 720, height: 42, text: 'HAMRO DESIGN STUDIO', fontFamily: 'Poppins', bold: true, fontSize: 20, letterSpacing: 4, fill: '#FCA5A5', align: 'center' }),
        ],
      },
    ],
  },

  // 2 ── Tihar / Deepawali (1080×1080)
  {
    slug: 'nepali-tihar-deepawali',
    name: 'Tihar & Deepawali (तिहार शुभकामना)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#D97706',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#1E1B4B', to: '#3B0764', angle: 155 },
        elements: [
          sh('ellipse', { x: 240, y: 140, width: 600, height: 600, fill: '#F59E0B', opacity: 0.14 }),
          sh('rect', { x: 44, y: 44, width: 992, height: 992, fill: 'transparent', stroke: '#FBBF24', strokeWidth: 3, cornerRadius: 28 }),
          st('🪔', { x: 470, y: 115, width: 140, height: 140, fontSize: 110 }),
          tx({ x: 100, y: 275, width: 880, height: 55, text: 'FESTIVAL OF LIGHTS · झिलिमिली पर्व', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 28, letterSpacing: 0, fill: '#FDE68A', align: 'center' }),
          tx({ x: 80, y: 350, width: 920, height: 120, text: 'शुभ दिपावली एवं तिहार', fontFamily: 'Yatra One', fontSize: 82, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          gr('sparkle', { x: 140, y: 365, width: 48, height: 48, fill: '#FBBF24' }),
          gr('sparkle', { x: 892, y: 365, width: 48, height: 48, fill: '#FBBF24' }),
          ln({ x: 320, y: 495, width: 440, height: 0, stroke: '#FBBF24', strokeWidth: 2 }),
          tx({ x: 140, y: 540, width: 800, height: 170, text: 'उज्यालो, सद्भाव र खुशीले भरिपूर्ण रहोस्\nकाग तिहार, कुकुर तिहार, लक्ष्मी पूजा र भाइटीकाको शुभकामना।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#E9D5FF', align: 'center' }),
          sh('rect', { x: 280, y: 760, width: 520, height: 74, fill: '#F59E0B', cornerRadius: 37 }),
          tx({ x: 280, y: 778, width: 520, height: 44, text: 'HAPPY TIHAR', fontFamily: 'Montserrat', bold: true, fontSize: 30, letterSpacing: 5, fill: '#1E1B4B', align: 'center' }),
          tx({ x: 160, y: 905, width: 760, height: 44, text: 'शान्ति र समृद्धिको कामना सहित', fontFamily: 'Mukta', fontSize: 24, letterSpacing: 0, fill: '#FDE68A', align: 'center' }),
        ],
      },
    ],
  },

  // 3 ── Teej Celebration (1080×1350)
  {
    slug: 'nepali-teej-celebration',
    name: 'Haritalika Teej (हरितालिका तीज)',
    category: 'festival',
    width: 1080,
    height: 1350,
    accent: '#DC2626',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#991B1B', to: '#701A75', angle: 160 },
        elements: [
          sh('rect', { x: 48, y: 48, width: 984, height: 1254, fill: 'transparent', stroke: '#FBBF24', strokeWidth: 4, cornerRadius: 24 }),
          sh('rect', { x: 300, y: 120, width: 480, height: 54, fill: '#15803D', stroke: '#FDE047', strokeWidth: 2, cornerRadius: 27 }),
          tx({ x: 300, y: 132, width: 480, height: 34, text: 'हरितालिका तीज पर्व', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 24, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 90, y: 240, width: 900, height: 220, text: 'तीजको हार्दिक\nशुभकामना', fontFamily: 'Yatra One', fontSize: 104, lineHeight: 1.15, letterSpacing: 0, fill: '#FEF08A', align: 'center' }),
          sh('ellipse', { x: 370, y: 520, width: 340, height: 340, fill: '#FFFFFF', opacity: 0.12, stroke: '#FBBF24', strokeWidth: 3 }),
          st('💃', { x: 450, y: 600, width: 180, height: 180, fontSize: 135 }),
          tx({ x: 130, y: 915, width: 820, height: 160, text: 'सौभाग्य, सुस्वास्थ्य र अटुट सम्बन्धको कामना।\nदर खाने दिन र तीजको रंगीन उत्सव।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          ln({ x: 340, y: 1120, width: 400, height: 0, stroke: '#FBBF24', strokeWidth: 2 }),
          tx({ x: 150, y: 1160, width: 780, height: 48, text: 'Happy Teej · हरियाली र उल्लासको पर्व', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 26, letterSpacing: 0, fill: '#FDE047', align: 'center' }),
        ],
      },
    ],
  },

  // 4 ── Holi / Fagu Purnima (1080×1080)
  {
    slug: 'nepali-holi-fagu',
    name: 'Holi / Fagu Purnima (फागु पूर्णिमा)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#EC4899',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#FFFBEB' },
        elements: [
          sh('ellipse', { x: -80, y: -60, width: 420, height: 420, fill: '#EC4899', opacity: 0.85 }),
          sh('ellipse', { x: 760, y: -40, width: 380, height: 380, fill: '#06B6D4', opacity: 0.85 }),
          sh('ellipse', { x: -60, y: 740, width: 400, height: 400, fill: '#F59E0B', opacity: 0.85 }),
          sh('ellipse', { x: 740, y: 720, width: 420, height: 420, fill: '#7047C6', opacity: 0.85 }),
          sh('rect', { x: 110, y: 130, width: 860, height: 820, fill: '#FFFFFF', cornerRadius: 36, shadow: { enabled: true, color: 'rgba(23,21,43,0.12)', blur: 32, offsetX: 0, offsetY: 14 } }),
          st('🎨', { x: 470, y: 185, width: 140, height: 140, fontSize: 104 }),
          tx({ x: 160, y: 345, width: 760, height: 110, text: 'फागु पूर्णिमाको शुभकामना', fontFamily: 'Yatra One', fontSize: 72, letterSpacing: 0, fill: '#17152B', align: 'center' }),
          tx({ x: 160, y: 470, width: 760, height: 120, text: 'HAPPY HOLI', fontFamily: 'Montserrat', bold: true, fontSize: 84, letterSpacing: 3, fill: '#EC4899', align: 'center' }),
          tx({ x: 200, y: 615, width: 680, height: 140, text: 'रंगहरूको पर्व होलीले तपाईंको जीवनमा\nनयाँ उत्साह, प्रेम र उमंग ल्याओस्।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#475569', align: 'center' }),
          sh('rect', { x: 310, y: 800, width: 460, height: 68, fill: '#7047C6', cornerRadius: 34 }),
          tx({ x: 310, y: 816, width: 460, height: 40, text: 'रंगीन उत्सव · CELEBRATE SAFELY', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 22, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
        ],
      },
    ],
  },

  // 5 ── Chhath Puja (1080×1080)
  {
    slug: 'nepali-chhath-puja',
    name: 'Chhath Puja Wishes (छठ पर्व)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#EA580C',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#FFEDD5', to: '#FED7AA', angle: 180 },
        elements: [
          sh('ellipse', { x: 310, y: 120, width: 460, height: 460, fill: '#F97316', opacity: 0.9 }),
          sh('ellipse', { x: 365, y: 175, width: 350, height: 350, fill: '#FACC15' }),
          sh('rect', { x: 0, y: 540, width: 1080, height: 540, fill: '#1E3A8A' }),
          sh('rect', { x: 0, y: 540, width: 1080, height: 14, fill: '#FDBA74' }),
          tx({ x: 100, y: 605, width: 880, height: 110, text: 'छठ पर्वको शुभकामना', fontFamily: 'Yatra One', fontSize: 82, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 130, y: 735, width: 820, height: 140, text: 'सूर्यदेव र छठी माताको कृपाले\nतपाईंको परिवारमा सुख, शान्ति र आरोग्य छाओस्।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#DBEAFE', align: 'center' }),
          sh('rect', { x: 330, y: 920, width: 420, height: 56, fill: '#F97316', cornerRadius: 28 }),
          tx({ x: 330, y: 932, width: 420, height: 36, text: 'HAPPY CHHATH PUJA', fontFamily: 'Poppins', bold: true, fontSize: 22, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
        ],
      },
    ],
  },

  // 6 ── Buddha Jayanti (1080×1080)
  {
    slug: 'nepali-buddha-jayanti',
    name: 'Buddha Jayanti (बुद्ध जयन्ती)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#0F766E',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#FEF9C3', to: '#FDE68A', angle: 165 },
        elements: [
          sh('rect', { x: 48, y: 48, width: 984, height: 984, fill: 'transparent', stroke: '#B45309', strokeWidth: 4, cornerRadius: 28 }),
          sh('ellipse', { x: 360, y: 120, width: 360, height: 360, fill: '#FFFFFF', opacity: 0.65, stroke: '#D97706', strokeWidth: 3 }),
          st('☸️', { x: 450, y: 205, width: 180, height: 180, fontSize: 135 }),
          tx({ x: 100, y: 525, width: 880, height: 110, text: 'बुद्ध जयन्तीको शुभकामना', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 72, letterSpacing: 0, fill: '#78350F', align: 'center' }),
          tx({ x: 140, y: 645, width: 800, height: 52, text: 'PEACE · COMPASSION · WISDOM', fontFamily: 'Poppins', bold: true, fontSize: 24, letterSpacing: 4, fill: '#B45309', align: 'center' }),
          ln({ x: 360, y: 715, width: 360, height: 0, stroke: '#D97706', strokeWidth: 2 }),
          tx({ x: 140, y: 745, width: 800, height: 130, text: '“अप्प दीपो भव” — शान्ति र करुणाको सन्देश\nलुम्बिनी नेपालबाट विश्वभर फैलिओस्।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#451A03', align: 'center' }),
          tx({ x: 200, y: 920, width: 680, height: 44, text: 'Happy Buddha Purnima · शान्तिको कामना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 24, letterSpacing: 0, fill: '#92400E', align: 'center' }),
        ],
      },
    ],
  },

  // 7 ── Nepali New Year 2083 (1080×1350)
  {
    slug: 'nepali-new-year-2083',
    name: 'Nepali New Year (नयाँ वर्ष २०८३)',
    category: 'festival',
    width: 1080,
    height: 1350,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#17152B', to: '#311E68', angle: 145 },
        elements: [
          sh('rect', { x: 48, y: 48, width: 984, height: 1254, fill: 'transparent', stroke: '#A78BFA', strokeWidth: 2.5, cornerRadius: 28 }),
          gr('sparkle', { x: 495, y: 120, width: 90, height: 90, fill: '#FBBF24' }),
          tx({ x: 140, y: 240, width: 800, height: 52, text: 'बिक्रम संवत् · VIKRAM SAMVAT', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 26, letterSpacing: 0, fill: '#C4B5FD', align: 'center' }),
          tx({ x: 90, y: 315, width: 900, height: 140, text: 'नयाँ वर्ष २०८३', fontFamily: 'Yatra One', fontSize: 112, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 110, y: 480, width: 860, height: 90, text: 'हार्दिक मंगलमय शुभकामना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 56, letterSpacing: 0, fill: '#FBBF24', align: 'center' }),
          sh('rect', { x: 170, y: 630, width: 740, height: 320, fill: '#241F48', stroke: '#7047C6', strokeWidth: 2, cornerRadius: 28 }),
          tx({ x: 210, y: 700, width: 660, height: 190, text: 'नयाँ वर्षले नयाँ सोच, नयाँ ऊर्जा\nर अपार सफलताको ढोका खोलोस्।\nसधैं मुस्कुराइरहनुहोस्!', fontFamily: 'Noto Sans Devanagari', fontSize: 34, lineHeight: 1.55, letterSpacing: 0, fill: '#F3F4F6', align: 'center' }),
          sh('rect', { x: 270, y: 1030, width: 540, height: 76, fill: '#7047C6', cornerRadius: 38 }),
          tx({ x: 270, y: 1050, width: 540, height: 40, text: 'HAPPY NEPALI NEW YEAR', fontFamily: 'Montserrat', bold: true, fontSize: 26, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 180, y: 1190, width: 720, height: 40, text: 'HAMRO DESIGN STUDIO · नेपाल', fontFamily: 'Noto Sans Devanagari', fontSize: 22, letterSpacing: 0, fill: '#A78BFA', align: 'center' }),
        ],
      },
    ],
  },

  // 8 ── Losar Greetings (1080×1080)
  {
    slug: 'nepali-losar-wishes',
    name: 'Losar Greetings (ल्होसार शुभकामना)',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#2563EB',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#0F172A', to: '#1E3A8A', angle: 160 },
        elements: [
          sh('rect', { x: 48, y: 48, width: 196, height: 16, fill: '#3B82F6' }),
          sh('rect', { x: 244, y: 48, width: 197, height: 16, fill: '#F8FAFC' }),
          sh('rect', { x: 441, y: 48, width: 197, height: 16, fill: '#EF4444' }),
          sh('rect', { x: 638, y: 48, width: 197, height: 16, fill: '#22C55E' }),
          sh('rect', { x: 835, y: 48, width: 197, height: 16, fill: '#FACC15' }),
          tx({ x: 100, y: 150, width: 880, height: 50, text: 'TASHI DELEK · टासी देलेक', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 30, letterSpacing: 0, fill: '#FACC15', align: 'center' }),
          tx({ x: 80, y: 240, width: 920, height: 120, text: 'ल्होसारको हार्दिक शुभकामना', fontFamily: 'Yatra One', fontSize: 76, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          st('🏔️', { x: 460, y: 400, width: 160, height: 160, fontSize: 120 }),
          tx({ x: 130, y: 600, width: 820, height: 160, text: 'सोनाम, तमु र ग्याल्पो ल्होसारको पावन अवसरमा\nसुस्वास्थ्य, दीर्घायु र प्रगतिको मंगलमय कामना।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#E2E8F0', align: 'center' }),
          sh('rect', { x: 300, y: 830, width: 480, height: 70, fill: '#FACC15', cornerRadius: 35 }),
          tx({ x: 300, y: 846, width: 480, height: 42, text: 'HAPPY LOSAR', fontFamily: 'Montserrat', bold: true, fontSize: 30, letterSpacing: 4, fill: '#0F172A', align: 'center' }),
        ],
      },
    ],
  },

  // 9 ── Christmas Celebration (1080×1080)
  {
    slug: 'nepali-christmas-greeting',
    name: 'Christmas Celebration Card',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#15803D',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#064E3B', to: '#022C22', angle: 150 },
        elements: [
          sh('rect', { x: 48, y: 48, width: 984, height: 984, fill: 'transparent', stroke: '#FCD34D', strokeWidth: 3, cornerRadius: 24 }),
          st('🎄', { x: 465, y: 120, width: 150, height: 150, fontSize: 120 }),
          tx({ x: 120, y: 310, width: 840, height: 110, text: 'Merry Christmas', fontFamily: 'Playfair Display', bold: true, fontSize: 88, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 120, y: 440, width: 840, height: 75, text: 'क्रिसमसको हार्दिक शुभकामना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 44, letterSpacing: 0, fill: '#FDE68A', align: 'center' }),
          ln({ x: 340, y: 550, width: 400, height: 0, stroke: '#EF4444', strokeWidth: 4 }),
          tx({ x: 160, y: 600, width: 760, height: 160, text: 'May your holidays sparkle with joy, warmth,\nand peace shared with loved ones.', fontFamily: 'Poppins', fontSize: 30, lineHeight: 1.5, fill: '#D1FAE5', align: 'center' }),
          sh('rect', { x: 310, y: 830, width: 460, height: 68, fill: '#DC2626', cornerRadius: 34 }),
          tx({ x: 310, y: 847, width: 460, height: 38, text: 'SEASON’S GREETINGS', fontFamily: 'Montserrat', bold: true, fontSize: 24, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
        ],
      },
    ],
  },

  // 10 ── Eid Mubarak Gold & Emerald (1080×1080)
  {
    slug: 'nepali-eid-mubarak',
    name: 'Eid Mubarak Gold & Emerald',
    category: 'festival',
    width: 1080,
    height: 1080,
    accent: '#059669',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#022C22', to: '#065F46', angle: 140 },
        elements: [
          sh('rect', { x: 46, y: 46, width: 988, height: 988, fill: 'transparent', stroke: '#FBBF24', strokeWidth: 3.5, cornerRadius: 24 }),
          gr('moon', { x: 465, y: 130, width: 150, height: 150, fill: '#FBBF24' }),
          gr('sparkle', { x: 635, y: 150, width: 44, height: 44, fill: '#FDE68A' }),
          tx({ x: 100, y: 330, width: 880, height: 120, text: 'Eid Mubarak', fontFamily: 'Cinzel', bold: true, fontSize: 88, letterSpacing: 4, fill: '#FDE68A', align: 'center' }),
          tx({ x: 120, y: 470, width: 840, height: 70, text: 'ईद मुबारक — हार्दिक शुभकामना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 40, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          ln({ x: 350, y: 575, width: 380, height: 0, stroke: '#FBBF24', strokeWidth: 2 }),
          tx({ x: 150, y: 630, width: 780, height: 160, text: 'प्रेम, भाइचारा, शान्ति र समृद्धिको शुभकामना।', fontFamily: 'Noto Sans Devanagari', fontSize: 32, lineHeight: 1.5, letterSpacing: 0, fill: '#D1FAE5', align: 'center' }),
          tx({ x: 200, y: 890, width: 680, height: 46, text: 'PEACE & BLESSINGS TO ALL', fontFamily: 'Poppins', bold: true, fontSize: 22, letterSpacing: 4, fill: '#FBBF24', align: 'center' }),
        ],
      },
    ],
  },

  // 11 ── Nepali Wedding Invitation (1050×1500)
  {
    slug: 'nepali-wedding-invitation',
    name: 'Nepali Wedding Invitation (शुभ विवाह)',
    category: 'festival',
    width: 1050,
    height: 1500,
    accent: '#9F1239',
    badge: 'premium',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#FFFBF2' },
        elements: [
          sh('rect', { x: 42, y: 42, width: 966, height: 1416, fill: 'transparent', stroke: '#9F1239', strokeWidth: 6, cornerRadius: 16 }),
          sh('rect', { x: 64, y: 64, width: 922, height: 1372, fill: 'transparent', stroke: '#D97706', strokeWidth: 2, cornerRadius: 12 }),
          st('🪷', { x: 465, y: 110, width: 120, height: 120, fontSize: 90 }),
          tx({ x: 120, y: 245, width: 810, height: 48, text: '॥ श्री गणेशाय नमः ॥', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 28, letterSpacing: 0, fill: '#B45309', align: 'center' }),
          tx({ x: 100, y: 315, width: 850, height: 110, text: 'शुभ विवाह निमन्त्रणा', fontFamily: 'Yatra One', fontSize: 76, letterSpacing: 0, fill: '#881337', align: 'center' }),
          ln({ x: 325, y: 455, width: 400, height: 0, stroke: '#D97706', strokeWidth: 2.5 }),
          tx({ x: 130, y: 505, width: 790, height: 90, text: 'आयुष्मान् आरव', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 64, letterSpacing: 0, fill: '#1F2937', align: 'center' }),
          tx({ x: 130, y: 605, width: 790, height: 55, text: 'संग', fontFamily: 'Noto Serif Devanagari', fontSize: 34, letterSpacing: 0, fill: '#B45309', align: 'center' }),
          tx({ x: 130, y: 670, width: 790, height: 90, text: 'सौभाग्यवती सृष्टि', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 64, letterSpacing: 0, fill: '#1F2937', align: 'center' }),
          sh('rect', { x: 135, y: 820, width: 780, height: 300, fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 1.5, cornerRadius: 20 }),
          tx({ x: 165, y: 855, width: 720, height: 230, text: 'वैवाहिक शुभ अवसरमा तपाईंको गरिमामय\nउपस्थितिको लागि हार्दिक निमन्त्रणा गर्दछौं।\n\nमिति: २०८३ बैशाख १८ गते · बिहान ११:०० बजे\nस्थान: हिमालय ब्याङ्क्वेट, काठमाडौँ', fontFamily: 'Noto Sans Devanagari', fontSize: 28, lineHeight: 1.5, letterSpacing: 0, fill: '#451A03', align: 'center' }),
          tx({ x: 150, y: 1205, width: 750, height: 48, text: 'आकांक्षी: समस्त परिवारजन', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 28, letterSpacing: 0, fill: '#881337', align: 'center' }),
          tx({ x: 150, y: 1280, width: 750, height: 42, text: 'WEDDING INVITATION · NEPAL', fontFamily: 'Poppins', bold: true, fontSize: 20, letterSpacing: 4, fill: '#B45309', align: 'center' }),
        ],
      },
    ],
  },
]
