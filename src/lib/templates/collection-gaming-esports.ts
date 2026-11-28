// ─────────────────────────────────────────────────────────────
// Hamro Design Studio — Gaming, Esports & Free Fire Templates
// Category: 'gaming'
// ─────────────────────────────────────────────────────────────

import type { TemplateDef } from './helpers'
import { tx, sh, ln, st, gr } from './helpers'

export const COLLECTION_GAMING_ESPORTS: TemplateDef[] = [
  // 1 ── Free Fire Guild Logo (500×500)
  {
    slug: 'gaming-free-fire-guild-logo',
    name: 'Free Fire Guild Logo',
    category: 'gaming',
    width: 500,
    height: 500,
    accent: '#F97316',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#0F172A', to: '#1E1B4B', angle: 135 },
        elements: [
          sh('ellipse', { x: 40, y: 40, width: 420, height: 420, fill: '#17152B', stroke: '#F97316', strokeWidth: 8 }),
          sh('ellipse', { x: 64, y: 64, width: 372, height: 372, fill: 'transparent', stroke: '#FACC15', strokeWidth: 2 }),
          gr('badge', { x: 110, y: 78, width: 280, height: 280, fill: '#EA580C' }),
          gr('bolt', { x: 200, y: 115, width: 100, height: 140, fill: '#FEF08A' }),
          sh('rect', { x: 55, y: 310, width: 390, height: 82, fill: '#09090B', stroke: '#FACC15', strokeWidth: 3, cornerRadius: 12 }),
          tx({ x: 65, y: 325, width: 370, height: 55, text: 'EVEREST SQUAD', fontFamily: 'Anton', fontSize: 44, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 100, y: 408, width: 300, height: 34, text: 'NEPAL GUILD · EST 2026', fontFamily: 'Montserrat', bold: true, fontSize: 14, letterSpacing: 3, fill: '#FDBA74', align: 'center' }),
        ],
      },
    ],
  },

  // 2 ── Esports Squad Avatar (1000×1000)
  {
    slug: 'gaming-esports-squad-avatar',
    name: 'Esports Squad Avatar',
    category: 'gaming',
    width: 1000,
    height: 1000,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#17152B', to: '#09090B', angle: 145 },
        elements: [
          sh('ellipse', { x: 90, y: 90, width: 820, height: 820, fill: '#1E1B4B', stroke: '#7047C6', strokeWidth: 16 }),
          sh('star', { x: 175, y: 175, width: 650, height: 650, numPoints: 8, innerRatio: 0.68, fill: '#311E68', stroke: '#38BDF8', strokeWidth: 4 }),
          st('🦅', { x: 350, y: 210, width: 300, height: 300, fontSize: 230 }),
          sh('rect', { x: 140, y: 600, width: 720, height: 150, fill: '#7047C6', stroke: '#FFFFFF', strokeWidth: 4, cornerRadius: 20 }),
          tx({ x: 150, y: 632, width: 700, height: 95, text: 'GORKHA PROS', fontFamily: 'Anton', fontSize: 82, letterSpacing: 6, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 200, y: 775, width: 600, height: 48, text: 'COMPETITIVE ESPORTS', fontFamily: 'Poppins', bold: true, fontSize: 24, letterSpacing: 5, fill: '#38BDF8', align: 'center' }),
        ],
      },
    ],
  },

  // 3 ── YouTube Gaming Banner (2560×1440)
  {
    slug: 'gaming-youtube-banner',
    name: 'YouTube Gaming Channel Banner',
    category: 'gaming',
    width: 2560,
    height: 1440,
    accent: '#06B6D4',
    badge: 'premium',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#090D16', to: '#1E1B4B', angle: 135 },
        elements: [
          sh('rect', { x: 0, y: 480, width: 2560, height: 480, fill: '#17152B', opacity: 0.9 }),
          sh('rect', { x: 0, y: 480, width: 2560, height: 6, fill: '#7047C6' }),
          sh('rect', { x: 0, y: 954, width: 2560, height: 6, fill: '#06B6D4' }),
          gr('bolt', { x: 460, y: 560, width: 220, height: 320, fill: '#7047C6', opacity: 0.45 }),
          gr('bolt', { x: 1880, y: 560, width: 220, height: 320, fill: '#06B6D4', opacity: 0.45 }),
          tx({ x: 520, y: 545, width: 1520, height: 55, text: 'DAILY STREAMS · TOURNAMENTS · HIGHLIGHTS', fontFamily: 'Montserrat', bold: true, fontSize: 32, letterSpacing: 8, fill: '#38BDF8', align: 'center' }),
          tx({ x: 460, y: 620, width: 1640, height: 150, text: 'HIMALAYAN GAMER', fontFamily: 'Anton', fontSize: 136, letterSpacing: 8, fill: '#FFFFFF', align: 'center' }),
          sh('rect', { x: 960, y: 805, width: 640, height: 82, fill: '#7047C6', cornerRadius: 41 }),
          tx({ x: 960, y: 825, width: 640, height: 46, text: 'SUBSCRIBE FOR MORE LIVE ACTION', fontFamily: 'Poppins', bold: true, fontSize: 28, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
        ],
      },
    ],
  },

  // 4 ── Gaming Live / Montage YouTube Thumbnail (1280×720)
  {
    slug: 'gaming-youtube-thumbnail',
    name: 'Gaming Montage YouTube Thumbnail',
    category: 'gaming',
    width: 1280,
    height: 720,
    accent: '#E11D48',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#18181B', to: '#4C0519', angle: 135 },
        elements: [
          sh('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'transparent', stroke: '#FACC15', strokeWidth: 14 }),
          sh('rect', { x: 70, y: 65, width: 260, height: 64, fill: '#E11D48', cornerRadius: 12 }),
          tx({ x: 70, y: 78, width: 260, height: 40, text: '● LIVE NOW', fontFamily: 'Montserrat', bold: true, fontSize: 28, letterSpacing: 2, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 70, y: 170, width: 760, height: 170, text: '1V4 CLUTCH', fontFamily: 'Anton', fontSize: 144, letterSpacing: 4, fill: '#FACC15', align: 'left' }),
          tx({ x: 70, y: 345, width: 780, height: 150, text: 'GRANDMASTER', fontFamily: 'Anton', fontSize: 112, letterSpacing: 3, fill: '#FFFFFF', align: 'left' }),
          sh('rect', { x: 70, y: 525, width: 560, height: 84, fill: '#7047C6', cornerRadius: 16 }),
          tx({ x: 90, y: 546, width: 520, height: 46, text: 'NEPAL TOURNAMENT FINALS', fontFamily: 'Poppins', bold: true, fontSize: 32, letterSpacing: 1, fill: '#FFFFFF', align: 'center' }),
          sh('ellipse', { x: 870, y: 150, width: 340, height: 340, fill: '#FACC15', opacity: 0.18 }),
          st('🔥', { x: 920, y: 195, width: 240, height: 240, fontSize: 190 }),
        ],
      },
    ],
  },

  // 5 ── Esports Tournament Registration Poster (1080×1350)
  {
    slug: 'gaming-tournament-poster',
    name: 'Esports Tournament Registration Poster',
    category: 'gaming',
    width: 1080,
    height: 1350,
    accent: '#7047C6',
    badge: 'new',
    pages: [
      {
        id: 'p1',
        background: { type: 'gradient', from: '#0F172A', to: '#17152B', angle: 160 },
        elements: [
          sh('rect', { x: 42, y: 42, width: 996, height: 1266, fill: 'transparent', stroke: '#7047C6', strokeWidth: 4, cornerRadius: 24 }),
          sh('rect', { x: 310, y: 95, width: 460, height: 56, fill: '#7047C6', cornerRadius: 28 }),
          tx({ x: 310, y: 108, width: 460, height: 34, text: 'SEASON 4 · OPEN QUALIFIER', fontFamily: 'Montserrat', bold: true, fontSize: 22, letterSpacing: 3, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 80, y: 205, width: 920, height: 135, text: 'NEPAL ESPORTS', fontFamily: 'Anton', fontSize: 124, letterSpacing: 4, fill: '#FFFFFF', align: 'center' }),
          tx({ x: 80, y: 345, width: 920, height: 120, text: 'CHAMPIONSHIP', fontFamily: 'Anton', fontSize: 108, letterSpacing: 5, fill: '#FACC15', align: 'center' }),
          sh('rect', { x: 140, y: 525, width: 800, height: 210, fill: '#1E1B4B', stroke: '#FACC15', strokeWidth: 3, cornerRadius: 24 }),
          tx({ x: 160, y: 555, width: 760, height: 42, text: 'TOTAL PRIZE POOL', fontFamily: 'Poppins', bold: true, fontSize: 24, letterSpacing: 5, fill: '#C4B5FD', align: 'center' }),
          tx({ x: 160, y: 615, width: 760, height: 95, text: 'NPR 2,50,000', fontFamily: 'Anton', fontSize: 82, letterSpacing: 4, fill: '#FACC15', align: 'center' }),
          sh('rect', { x: 140, y: 790, width: 380, height: 180, fill: '#241F48', cornerRadius: 20 }),
          tx({ x: 165, y: 825, width: 330, height: 120, text: 'FORMAT\n4v4 Squad Battle\n64 Teams Max', fontFamily: 'Poppins', bold: true, fontSize: 24, lineHeight: 1.4, fill: '#FFFFFF', align: 'center' }),
          sh('rect', { x: 560, y: 790, width: 380, height: 180, fill: '#241F48', cornerRadius: 20 }),
          tx({ x: 585, y: 825, width: 330, height: 120, text: 'ENTRY FEE\nRs. 500 / Squad\nRegister Online', fontFamily: 'Poppins', bold: true, fontSize: 24, lineHeight: 1.4, fill: '#38BDF8', align: 'center' }),
          sh('rect', { x: 240, y: 1055, width: 600, height: 84, fill: '#22C55E', cornerRadius: 42 }),
          tx({ x: 240, y: 1076, width: 600, height: 44, text: 'REGISTER YOUR SQUAD NOW', fontFamily: 'Montserrat', bold: true, fontSize: 28, letterSpacing: 2, fill: '#052E16', align: 'center' }),
          tx({ x: 180, y: 1200, width: 720, height: 42, text: 'LIVE ON YOUTUBE & DISCORD · KATHMANDU', fontFamily: 'Poppins', bold: true, fontSize: 22, letterSpacing: 3, fill: '#94A3B8', align: 'center' }),
        ],
      },
    ],
  },
]
