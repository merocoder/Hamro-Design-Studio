// ─────────────────────────────────────────────────────────────
// Hamro Design Studio — School, Certificates & Business Templates
// Categories: 'education' and 'business'
// ─────────────────────────────────────────────────────────────

import { createTableElement } from '../types'
import type { TemplateDef } from './helpers'
import { tx, sh, ln, st, gr } from './helpers'

export const COLLECTION_EDUCATION_BUSINESS: TemplateDef[] = [
  // 1 ── Appreciation Certificate (Bilingual Nepali + English, 1754×1240)
  {
    slug: 'school-appreciation-certificate',
    name: 'Appreciation Certificate (प्रशंसा पत्र)',
    category: 'education',
    width: 1754,
    height: 1240,
    accent: '#B45309',
    badge: 'premium',
    fields: [
      { key: 'school', label: 'School / Organization', example: 'Sagarmatha Secondary School' },
      { key: 'recipient', label: 'Recipient Name', example: 'Aayush Sharma' },
      { key: 'award', label: 'Achievement / Reason', example: 'First Position in Science Exhibition 2083' },
      { key: 'date', label: 'Date', example: '2083 Jestha 10' },
    ],
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#FFFCF5' },
        elements: [
          sh('rect', { x: 42, y: 42, width: 1670, height: 1156, fill: 'transparent', stroke: '#17152B', strokeWidth: 10 }),
          sh('rect', { x: 68, y: 68, width: 1618, height: 1104, fill: 'transparent', stroke: '#D97706', strokeWidth: 3 }),
          gr('badge', { x: 807, y: 115, width: 140, height: 140, fill: '#D97706' }),
          st('🏆', { x: 837, y: 145, width: 80, height: 80, fontSize: 58 }),
          tx({ x: 220, y: 270, width: 1314, height: 55, text: '{{school}}', fontFamily: 'Poppins', bold: true, fontSize: 30, letterSpacing: 4, fill: '#7047C6', align: 'center' }),
          tx({ x: 200, y: 340, width: 1354, height: 82, text: 'प्रशंसा पत्र · CERTIFICATE OF APPRECIATION', fontFamily: 'Noto Serif Devanagari', bold: true, fontSize: 52, letterSpacing: 0, fill: '#17152B', align: 'center' }),
          ln({ x: 627, y: 440, width: 500, height: 0, stroke: '#D97706', strokeWidth: 3 }),
          tx({ x: 277, y: 480, width: 1200, height: 50, text: 'This certificate is proudly presented to', fontFamily: 'Playfair Display', italic: true, fontSize: 32, fill: '#475569', align: 'center' }),
          tx({ x: 177, y: 555, width: 1400, height: 100, text: '{{recipient}}', fontFamily: 'Playfair Display', bold: true, fontSize: 82, fill: '#17152B', align: 'center' }),
          ln({ x: 477, y: 675, width: 800, height: 0, stroke: '#D97706', strokeWidth: 2 }),
          tx({ x: 277, y: 715, width: 1200, height: 110, text: 'in recognition of outstanding achievement in\n{{award}}', fontFamily: 'Noto Sans Devanagari', fontSize: 34, lineHeight: 1.45, letterSpacing: 0, fill: '#334155', align: 'center' }),
          tx({ x: 240, y: 940, width: 400, height: 48, text: '{{date}}', fontFamily: 'Poppins', bold: true, fontSize: 28, fill: '#17152B', align: 'center' }),
          ln({ x: 250, y: 1000, width: 380, height: 0, stroke: '#17152B', strokeWidth: 2 }),
          tx({ x: 240, y: 1015, width: 400, height: 38, text: 'DATE / मिति', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 20, letterSpacing: 0, fill: '#64748B', align: 'center' }),
          tx({ x: 1114, y: 940, width: 400, height: 48, text: 'Principal / Coordinator', fontFamily: 'Playfair Display', italic: true, fontSize: 30, fill: '#17152B', align: 'center' }),
          ln({ x: 1124, y: 1000, width: 380, height: 0, stroke: '#17152B', strokeWidth: 2 }),
          tx({ x: 1114, y: 1015, width: 400, height: 38, text: 'SIGNATURE / हस्ताक्षर', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 20, letterSpacing: 0, fill: '#64748B', align: 'center' }),
        ],
      },
    ],
  },

  // 2 ── School Admissions Open Poster (1240×1754)
  {
    slug: 'school-admissions-open',
    name: 'School Admissions Open (भर्ना खुल्यो)',
    category: 'education',
    width: 1240,
    height: 1754,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#F7F6FB' },
        elements: [
          sh('rect', { x: 0, y: 0, width: 1240, height: 470, fill: '#17152B' }),
          sh('rect', { x: 0, y: 470, width: 1240, height: 14, fill: '#7047C6' }),
          sh('rect', { x: 380, y: 80, width: 480, height: 54, fill: '#7047C6', cornerRadius: 27 }),
          tx({ x: 380, y: 93, width: 480, height: 34, text: 'ACADEMIC SESSION 2083', fontFamily: 'Montserrat', bold: true, fontSize: 22, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 100, y: 175, width: 1040, height: 115, text: 'भर्ना खुल्यो!', fontFamily: 'Yatra One', fontSize: 104, letterSpacing: 0, fill: '#FACC15', align: 'center' }),
          tx({ x: 100, y: 315, width: 1040, height: 90, text: 'ADMISSIONS OPEN', fontFamily: 'Montserrat', bold: true, fontSize: 72, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 120, y: 540, width: 1000, height: 80, text: 'Playgroup to Grade 10 · SEE & +2 Streams', fontFamily: 'Poppins', bold: true, fontSize: 38, fill: '#17152B', align: 'center' }),
          sh('rect', { x: 110, y: 660, width: 1020, height: 420, fill: '#FFFFFF', stroke: '#E2E0F0', strokeWidth: 2, cornerRadius: 28 }),
          tx({ x: 160, y: 710, width: 920, height: 320, text: '✓  Smart Classrooms & STEM Computer Lab\n✓  Experienced & Caring Nepali Faculty\n✓  Sports, Music, Arts & Robotics Clubs\n✓  Merit Scholarships Available for Top Students', fontFamily: 'Poppins', bold: true, fontSize: 32, lineHeight: 1.75, fill: '#334155', align: 'left' }),
          sh('rect', { x: 110, y: 1140, width: 1020, height: 220, fill: '#7047C6', cornerRadius: 28 }),
          tx({ x: 160, y: 1185, width: 920, height: 140, text: 'नयाँ भर्नाको लागि आजै सम्पर्क गर्नुहोस्\nLimited Seats Available · Form Distribution Open', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 34, lineHeight: 1.5, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 120, y: 1440, width: 1000, height: 140, text: 'Sagarmatha Model School · Kathmandu\nPhone: +977-01-4400123 · info@school.edu.np', fontFamily: 'Poppins', bold: true, fontSize: 30, lineHeight: 1.55, fill: '#17152B', align: 'center' }),
        ],
      },
    ],
  },

  // 3 ── School Notice Card (1240×1754)
  {
    slug: 'school-urgent-notice',
    name: 'School Notice Poster (जरुरी सूचना)',
    category: 'education',
    width: 1240,
    height: 1754,
    accent: '#2563EB',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#FFFFFF' },
        elements: [
          sh('rect', { x: 48, y: 48, width: 1144, height: 1658, fill: 'transparent', stroke: '#1E3A8A', strokeWidth: 6, cornerRadius: 18 }),
          sh('rect', { x: 80, y: 80, width: 1080, height: 220, fill: '#1E3A8A', cornerRadius: 14 }),
          tx({ x: 120, y: 120, width: 1000, height: 64, text: 'हिमालय पब्लिक सेकेन्डरी स्कुल', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 48, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 120, y: 200, width: 1000, height: 48, text: 'Pokhara-8, Kaski · Est. 2052 B.S.', fontFamily: 'Poppins', fontSize: 28, fill: '#BFDBFE', align: 'center' }),
          sh('rect', { x: 350, y: 360, width: 540, height: 84, fill: '#DC2626', cornerRadius: 42 }),
          tx({ x: 350, y: 380, width: 540, height: 48, text: 'अत्यन्त जरुरी सूचना', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 36, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 130, y: 490, width: 980, height: 48, text: 'मिति: २०८३ बैशाख ०५ गते', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 28, letterSpacing: 0, fill: '#475569', align: 'right' }),
          ln({ x: 130, y: 560, width: 980, height: 0, stroke: '#CBD5E1', strokeWidth: 2 }),
          tx({ x: 130, y: 620, width: 980, height: 520, text: 'उपरोक्त सम्बन्धमा यस विद्यालयमा अध्ययनरत सम्पूर्ण विद्यार्थी, अभिभावक तथा शिक्षकज्यूहरूलाई आगामी वार्षिक परीक्षा र अभिभावक दिवस सम्बन्धी विशेष कार्यक्रममा उपस्थित हुन हार्दिक अनुरोध गरिन्छ।\n\nसमय: बिहान १०:०० बजे\nस्थान: विद्यालयको मुख्य सभाहल', fontFamily: 'Noto Sans Devanagari', fontSize: 36, lineHeight: 1.65, letterSpacing: 0, fill: '#0F172A', align: 'left' }),
          sh('rect', { x: 130, y: 1240, width: 980, height: 150, fill: '#EFF6FF', stroke: '#93C5FD', strokeWidth: 2, cornerRadius: 16 }),
          tx({ x: 160, y: 1275, width: 920, height: 80, text: 'थप जानकारीको लागि प्रशासन शाखामा सम्पर्क राख्नुहोला।', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 30, letterSpacing: 0, fill: '#1E3A8A', align: 'center' }),
          tx({ x: 680, y: 1495, width: 430, height: 95, text: '……………………………\nप्रधानाध्यापक / Principal', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 28, lineHeight: 1.4, letterSpacing: 0, fill: '#1E293B', align: 'center' }),
        ],
      },
    ],
  },

  // 4 ── School Exam Routine Table (1240×1754)
  {
    slug: 'school-exam-routine',
    name: 'Exam Routine Schedule',
    category: 'education',
    width: 1240,
    height: 1754,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#F7F6FB' },
        elements: [
          sh('rect', { x: 0, y: 0, width: 1240, height: 300, fill: '#17152B' }),
          tx({ x: 100, y: 70, width: 1040, height: 70, text: 'FINAL TERM EXAMINATION ROUTINE', fontFamily: 'Montserrat', bold: true, fontSize: 48, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 100, y: 160, width: 1040, height: 60, text: 'वार्षिक परीक्षा समय–तालिका २०८३ · Time: 11:00 AM – 2:00 PM', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 30, letterSpacing: 0, fill: '#C4B5FD', align: 'center' }),
          createTableElement({
            x: 90,
            y: 380,
            width: 1060,
            rows: 6,
            cols: 4,
            rowHeight: 110,
            header: ['Date / मिति', 'Day', 'Subject / विषय', 'Full Marks'],
            headerFill: '#7047C6',
            headerTextColor: '#FFFFFF',
            borderColor: '#D8D3EE',
            borderWidth: 2,
            fill: '#FFFFFF',
            textColor: '#17152B',
            fontSize: 26,
            fontFamily: 'Noto Sans Devanagari',
          }),
          sh('rect', { x: 90, y: 1140, width: 1060, height: 220, fill: '#FFFFFF', stroke: '#DDD6FE', strokeWidth: 2, cornerRadius: 20 }),
          tx({ x: 130, y: 1175, width: 980, height: 150, text: 'Important Instructions:\n1. Students must carry their Admit Card daily.\n2. Arrive at the examination hall 15 minutes early.', fontFamily: 'Poppins', bold: true, fontSize: 26, lineHeight: 1.6, fill: '#334155', align: 'left' }),
          tx({ x: 120, y: 1470, width: 1000, height: 48, text: 'WISH YOU ALL THE BEST! · शुभकामना!', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 32, letterSpacing: 0, fill: '#7047C6', align: 'center' }),
        ],
      },
    ],
  },

  // 5 ── Student ID Card (650×1000)
  {
    slug: 'school-student-id-card',
    name: 'Student Identity Card',
    category: 'education',
    width: 650,
    height: 1000,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#FFFFFF' },
        elements: [
          sh('rect', { x: 0, y: 0, width: 650, height: 260, fill: '#17152B' }),
          sh('rect', { x: 0, y: 260, width: 650, height: 16, fill: '#7047C6' }),
          tx({ x: 40, y: 55, width: 570, height: 50, text: 'EVEREST ACADEMY', fontFamily: 'Montserrat', bold: true, fontSize: 34, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 40, y: 115, width: 570, height: 40, text: 'STUDENT IDENTITY CARD', fontFamily: 'Poppins', bold: true, fontSize: 20, letterSpacing: 3, fill: '#C4B5FD', align: 'center' }),
          sh('ellipse', { x: 195, y: 190, width: 260, height: 260, fill: '#EDE9FE', stroke: '#7047C6', strokeWidth: 8 }),
          st('🎓', { x: 255, y: 250, width: 140, height: 140, fontSize: 104 }),
          tx({ x: 40, y: 495, width: 570, height: 56, text: 'Aarav Gurung', fontFamily: 'Poppins', bold: true, fontSize: 42, fill: '#17152B', align: 'center' }),
          sh('rect', { x: 185, y: 560, width: 280, height: 44, fill: '#7047C6', cornerRadius: 22 }),
          tx({ x: 185, y: 569, width: 280, height: 30, text: 'GRADE 10 · SEC A', fontFamily: 'Poppins', bold: true, fontSize: 18, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 80, y: 655, width: 490, height: 190, text: 'Roll No:      14\nDOB:          2068-04-12\nBlood Grp: O+\nGuardian:   +977 9800000000', fontFamily: 'Poppins', bold: true, fontSize: 24, lineHeight: 1.7, fill: '#334155', align: 'left' }),
          sh('rect', { x: 0, y: 920, width: 650, height: 80, fill: '#17152B' }),
          tx({ x: 40, y: 944, width: 570, height: 36, text: 'VALID FOR ACADEMIC YEAR 2083', fontFamily: 'Poppins', bold: true, fontSize: 18, letterSpacing: 2, fill: '#C4B5FD', align: 'center' }),
        ],
      },
    ],
  },

  // 6 ── Nepali Business Card (1050×600)
  {
    slug: 'business-nepali-studio-card',
    name: 'Modern Creative Business Card',
    category: 'business',
    width: 1050,
    height: 600,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#17152B' },
        elements: [
          sh('rect', { x: 0, y: 0, width: 32, height: 600, fill: '#7047C6' }),
          sh('ellipse', { x: 760, y: -120, width: 420, height: 420, fill: '#7047C6', opacity: 0.25 }),
          sh('rect', { x: 85, y: 78, width: 72, height: 72, fill: '#7047C6', cornerRadius: 16 }),
          tx({ x: 85, y: 92, width: 72, height: 48, text: 'H', fontFamily: 'Montserrat', bold: true, fontSize: 40, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 180, y: 88, width: 520, height: 42, text: 'HAMRO STUDIO PVT. LTD.', fontFamily: 'Montserrat', bold: true, fontSize: 26, letterSpacing: 3, fill: '#C4B5FD', align: 'left' }),
          tx({ x: 85, y: 220, width: 780, height: 72, text: 'Prakash Adhikari', fontFamily: 'Poppins', bold: true, fontSize: 54, fill: '#FFFFFF', align: 'left' }),
          tx({ x: 85, y: 298, width: 780, height: 44, text: 'Creative Director & Brand Designer', fontFamily: 'Poppins', fontSize: 24, fill: '#A78BFA', align: 'left' }),
          ln({ x: 85, y: 375, width: 420, height: 0, stroke: '#7047C6', strokeWidth: 3 }),
          tx({ x: 85, y: 415, width: 880, height: 120, text: '+977 98510-00000  ·  hello@hamrostudio.com.np\nDurbar Marg, Kathmandu, Nepal', fontFamily: 'Poppins', fontSize: 22, lineHeight: 1.65, fill: '#E2E8F0', align: 'left' }),
        ],
      },
    ],
  },

  // 7 ── Himalayan Cafe & Momo Menu (1240×1754)
  {
    slug: 'business-cafe-momo-menu',
    name: 'Himalayan Cafe & Momo Menu',
    category: 'business',
    width: 1240,
    height: 1754,
    accent: '#D97706',
    badge: 'premium',
    pages: [
      {
        id: 'p1',
        background: { type: 'solid', color: '#1C1917' },
        elements: [
          sh('rect', { x: 48, y: 48, width: 1144, height: 1658, fill: 'transparent', stroke: '#F59E0B', strokeWidth: 3, cornerRadius: 20 }),
          tx({ x: 120, y: 110, width: 1000, height: 48, text: 'AUTHENTIC NEPALI FLAVORS', fontFamily: 'Montserrat', bold: true, fontSize: 24, letterSpacing: 6, fill: '#FBBF24', align: 'center' }),
          tx({ x: 120, y: 175, width: 1000, height: 120, text: 'HIMALAYAN CAFE', fontFamily: 'Anton', fontSize: 104, letterSpacing: 5, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 120, y: 300, width: 1000, height: 55, text: 'मःम, खाजा र कफी मेनु', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 34, letterSpacing: 0, fill: '#FDE68A', align: 'center' }),
          ln({ x: 320, y: 390, width: 600, height: 0, stroke: '#F59E0B', strokeWidth: 2 }),
          sh('rect', { x: 120, y: 455, width: 1000, height: 56, fill: '#F59E0B', cornerRadius: 12 }),
          tx({ x: 150, y: 467, width: 940, height: 38, text: 'SPECIAL MOMO & KHAJA', fontFamily: 'Montserrat', bold: true, fontSize: 26, letterSpacing: 4, fill: '#1C1917', align: 'left' }),
          tx({ x: 140, y: 545, width: 960, height: 340, text: 'Steam Buff / Chicken Momo                     Rs. 180\nJhol Momo (Kathmandu Special)               Rs. 220\nC-Momo (Chilli Tossed Crispy)                   Rs. 250\nNewari Khaja Set                                        Rs. 380', fontFamily: 'Poppins', bold: true, fontSize: 30, lineHeight: 1.85, fill: '#F5F5F4', align: 'left' }),
          sh('rect', { x: 120, y: 940, width: 1000, height: 56, fill: '#F59E0B', cornerRadius: 12 }),
          tx({ x: 150, y: 952, width: 940, height: 38, text: 'HIMALAYAN COFFEE & TEA', fontFamily: 'Montserrat', bold: true, fontSize: 26, letterSpacing: 4, fill: '#1C1917', align: 'left' }),
          tx({ x: 140, y: 1030, width: 960, height: 340, text: 'Ilam Orthodox Masala Tea                         Rs. 90\nHimalayan Espresso Americano               Rs. 160\nCaramel Latte                                             Rs. 220\nFresh Peach Iced Tea                                 Rs. 190', fontFamily: 'Poppins', bold: true, fontSize: 30, lineHeight: 1.85, fill: '#F5F5F4', align: 'left' }),
          tx({ x: 120, y: 1520, width: 1000, height: 60, text: 'Thamel & Jhamsikhel · Free Home Delivery: 9801234567', fontFamily: 'Poppins', fontSize: 24, fill: '#FBBF24', align: 'center' }),
        ],
      },
    ],
  },

  // 8 ── Dashain Mega Sale Promo (1080×1080)
  {
    slug: 'business-dashain-mega-sale',
    name: 'Dashain Mega Sale Promo (दशैं अफर)',
    category: 'business',
    width: 1080,
    height: 1080,
    accent: '#DC2626',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#991B1B', to: '#7047C6', angle: 135 },
        elements: [
          sh('rect', { x: 56, y: 56, width: 968, height: 968, fill: '#17152B', opacity: 0.3, cornerRadius: 32 }),
          sh('rect', { x: 310, y: 110, width: 460, height: 58, fill: '#FACC15', cornerRadius: 29 }),
          tx({ x: 310, y: 124, width: 460, height: 36, text: 'LIMITED TIME OFFER', fontFamily: 'Montserrat', bold: true, fontSize: 24, letterSpacing: 3, fill: '#17152B', align: 'center' }),
          tx({ x: 90, y: 215, width: 900, height: 115, text: 'दशैं महा–बचत सेल', fontFamily: 'Yatra One', fontSize: 88, letterSpacing: 0, fill: '#FFFFFF', align: 'center' }),
          sh('ellipse', { x: 330, y: 360, width: 420, height: 420, fill: '#FACC15', stroke: '#FFFFFF', strokeWidth: 8 }),
          tx({ x: 350, y: 455, width: 380, height: 50, text: 'UP TO', fontFamily: 'Montserrat', bold: true, fontSize: 34, letterSpacing: 5, fill: '#991B1B', align: 'center' }),
          tx({ x: 340, y: 505, width: 400, height: 140, text: '50%', fontFamily: 'Anton', fontSize: 136, fill: '#17152B', align: 'center' }),
          tx({ x: 350, y: 650, width: 380, height: 54, text: 'OFF EVERYTHING', fontFamily: 'Montserrat', bold: true, fontSize: 28, letterSpacing: 2, fill: '#991B1B', align: 'center' }),
          sh('rect', { x: 220, y: 840, width: 640, height: 78, fill: '#FFFFFF', cornerRadius: 39 }),
          tx({ x: 220, y: 860, width: 640, height: 44, text: 'SHOP NOW · अर्डर गर्नुहोस्', fontFamily: 'Noto Sans Devanagari', bold: true, fontSize: 28, letterSpacing: 0, fill: '#7047C6', align: 'center' }),
        ],
      },
    ],
  },

  // 9 ── Local Retail Shop Facebook Promo (1200×630)
  {
    slug: 'business-retail-promo-banner',
    name: 'Business Promo Facebook Banner',
    category: 'business',
    width: 1200,
    height: 630,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#17152B', to: '#4C1D95', angle: 130 },
        elements: [
          sh('ellipse', { x: 840, y: -60, width: 480, height: 480, fill: '#7047C6', opacity: 0.4 }),
          sh('rect', { x: 64, y: 74, width: 280, height: 44, fill: '#7047C6', cornerRadius: 22 }),
          tx({ x: 64, y: 83, width: 280, height: 30, text: 'NEW COLLECTION 2083', fontFamily: 'Poppins', bold: true, fontSize: 16, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 64, y: 155, width: 720, height: 150, text: 'Crafted in Nepal.\nBuilt for Modern Brands.', fontFamily: 'Montserrat', bold: true, fontSize: 54, lineHeight: 1.2, fill: '#FFFFFF', align: 'left' }),
          tx({ x: 64, y: 345, width: 680, height: 90, text: 'नेपाली उत्पादन र आधुनिक सेवाको भरपर्दो गन्तव्य।', fontFamily: 'Noto Sans Devanagari', fontSize: 28, letterSpacing: 0, fill: '#E9D5FF', align: 'left' }),
          sh('rect', { x: 64, y: 468, width: 320, height: 68, fill: '#FFFFFF', cornerRadius: 34 }),
          tx({ x: 64, y: 486, width: 320, height: 36, text: 'VISIT OUR STORE →', fontFamily: 'Montserrat', bold: true, fontSize: 20, letterSpacing: 1, fill: '#17152B', align: 'center' }),
          sh('rect', { x: 825, y: 115, width: 300, height: 400, fill: '#241F48', stroke: '#A78BFA', strokeWidth: 3, cornerRadius: 28 }),
          st('🛍️', { x: 900, y: 220, width: 150, height: 150, fontSize: 115 }),
        ],
      },
    ],
  },
]
