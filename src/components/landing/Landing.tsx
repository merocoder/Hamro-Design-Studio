'use client'

import { useState } from 'react'
import {
  ArrowRight,
  Search,
  Layers,
  Type,
  Download,
  Sparkles,
  Users,
  Smartphone,
  LayoutTemplate,
  Gamepad2,
  GraduationCap,
  Briefcase,
  Instagram,
  Presentation,
  Check,
  Wand2,
} from 'lucide-react'
import { useAppStore } from '@/store/app-store'
import { useEditorStore } from '@/store/editor-store'
import { Logo, LogoMark } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { DesignPreview } from '@/components/design-preview'
import { AuthDialog } from '@/components/auth/AuthDialog'
import { useAuth } from '@/lib/auth/client'
import { TEMPLATES } from '@/lib/templates'
import { createDesign } from '@/components/dashboard/hooks'
import { fillTemplateFields } from '@/lib/templates/fields'
import { toast } from '@/hooks/use-toast'

const CATEGORY_CARDS = [
  {
    id: 'festival',
    title: 'Festival posters',
    nepali: 'चाडपर्व र शुभकामना',
    desc: 'Dashain, Tihar, Teej, Holi, New Year & cultural flyers',
    icon: Sparkles,
    accent: '#D97706',
    fallbackGradient: 'linear-gradient(135deg, #B91C1C 0%, #D97706 100%)',
    previewTitles: ['शुभ विजया दशमी', 'Tihar Lights', 'नयाँ वर्ष'],
  },
  {
    id: 'gaming',
    title: 'Gaming designs',
    nepali: 'गेमिङ ब्यानर र लोगो',
    desc: 'Free Fire guild logos, esports banners & tournament posters',
    icon: Gamepad2,
    accent: '#7047C6',
    fallbackGradient: 'linear-gradient(135deg, #17152B 0%, #7047C6 100%)',
    previewTitles: ['GUILD EMBLEM', 'ESPORTS', 'TOURNAMENT'],
  },
  {
    id: 'social',
    title: 'Social media',
    nepali: 'सोसल मिडिया पोस्ट',
    desc: 'Instagram posts, stories, Facebook covers & YouTube thumbnails',
    icon: Instagram,
    accent: '#E11D48',
    fallbackGradient: 'linear-gradient(135deg, #7047C6 0%, #EC4899 100%)',
    previewTitles: ['INSTA POST', 'STORY', 'COVER'],
  },
  {
    id: 'education',
    title: 'Certificates & school',
    nepali: 'विद्यालय र प्रमाणपत्र',
    desc: 'Certificates, admission notices, exam routines & ID cards',
    icon: GraduationCap,
    accent: '#0F766E',
    fallbackGradient: 'linear-gradient(135deg, #17152B 0%, #0F766E 100%)',
    previewTitles: ['प्रशंसा पत्र', 'ADMISSION OPEN', 'NOTICE'],
  },
  {
    id: 'business',
    title: 'Business & ads',
    nepali: 'व्यापार र विज्ञापन',
    desc: 'Business cards, café menus, festive sales & shop flyers',
    icon: Briefcase,
    accent: '#1D4ED8',
    fallbackGradient: 'linear-gradient(135deg, #1E293B 0%, #4F46E5 100%)',
    previewTitles: ['MENU', 'BUSINESS CARD', 'MEGA SALE'],
  },
  {
    id: 'presentation',
    title: 'Presentations & decks',
    nepali: 'प्रस्तुति र स्लाइड',
    desc: 'Pitch decks, school slides, resumes & printed A4 posters',
    icon: Presentation,
    accent: '#7047C6',
    fallbackGradient: 'linear-gradient(135deg, #312E81 0%, #7047C6 100%)',
    previewTitles: ['PITCH DECK', 'A4 POSTER', 'RESUME'],
  },
] as const

const STUDIO_FEATURES = [
  {
    icon: Layers,
    title: 'True Editable Layers',
    desc: 'Every heading, photo, vector shape, and frame stays independently selectable, lockable, and reorderable on a multi-page Konva canvas.',
  },
  {
    icon: Type,
    title: 'Nepali & Preeti Typography',
    desc: 'Built-in Devanagari fonts (Noto Sans Devanagari, Mukta, Kalam, Hind) plus an instant Preeti-to-Unicode converter inside the text panel.',
  },
  {
    icon: LayoutTemplate,
    title: 'Cultural & Local Templates',
    desc: 'Start immediately with editable Dashain, Tihar, school admission, certificate, Free Fire guild logo, café menu, and social templates.',
  },
  {
    icon: Wand2,
    title: 'Built-in AI Design Tools',
    desc: 'Generate bilingual Nepali & English copy, create custom artwork, translate designs, and organize magic layers directly in the editor.',
  },
  {
    icon: Download,
    title: 'Print & Web Export',
    desc: 'Export crisp artwork up to 3× resolution in PNG, JPG, WebP, SVG, PDF, PPTX, GIF, or MP4 video with zero watermarks.',
  },
  {
    icon: Users,
    title: 'Cloud Sync & Sharing',
    desc: 'Keep your projects private in your Google account or share view/edit links with teammates and classmates for live feedback.',
  },
]

function StudioCanvasShowcase() {
  return (
    <div className="rounded-2xl border border-[#17152B]/12 bg-white shadow-[0_24px_64px_-24px_rgba(23,21,43,0.18)] overflow-hidden">
      {/* Window bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#17152B] text-white">
        <div className="flex items-center gap-2 min-w-0">
          <LogoMark size={22} />
          <span className="text-xs font-semibold truncate">Dashain Greetings 2083 · 1080 × 1080</span>
        </div>
        <span className="text-[11px] font-medium text-white/70 whitespace-nowrap shrink-0">Saved</span>
      </div>

      <div className="grid grid-cols-12 min-h-[300px] sm:min-h-[340px]">
        {/* Left tool rail + mini layers */}
        <div className="col-span-4 sm:col-span-4 border-r border-[#17152B]/10 bg-[#F7F6FB] p-3 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5C5975] mb-2">Editable Layers</div>
            <div className="space-y-1.5">
              {[
                { label: 'शुभ विजया दशमी', sub: 'Noto Sans Devanagari', active: true },
                { label: 'Dhaka Pattern Band', sub: 'Vector shape', active: false },
                { label: 'Jamara & Tika Crest', sub: 'Graphic layer', active: false },
                { label: 'Crimson Gradient', sub: 'Page background', active: false },
              ].map((layer) => (
                <div
                  key={layer.label}
                  className={`rounded-lg px-2.5 py-2 border text-left transition-colors ${
                    layer.active
                      ? 'bg-white border-[#7047C6]/40 shadow-xs'
                      : 'bg-white/60 border-[#17152B]/8'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#17152B] truncate">{layer.label}</div>
                  <div className="text-[10px] text-[#5C5975] truncate">{layer.sub}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-[#17152B]/10 text-[11px] text-[#7047C6] font-semibold flex items-center gap-1.5">
            <Smartphone size={13} /> Preeti → Unicode ready
          </div>
        </div>

        {/* Center canvas */}
        <div className="col-span-8 sm:col-span-8 bg-[#ECE9F7] flex items-center justify-center p-5 sm:p-7">
          <div
            className="relative w-full max-w-[300px] aspect-square rounded-xl shadow-xl overflow-hidden flex flex-col items-center justify-center p-5 text-center"
            style={{ background: 'linear-gradient(145deg, #991B1B 0%, #7047C6 100%)' }}
          >
            {/* subtle decorative diamond frame */}
            <div className="w-40 h-40 rounded-2xl border-2 border-[#FDE68A]/50 rotate-45 absolute opacity-50 pointer-events-none" />
            <div className="relative z-10 border-2 border-white/85 rounded-lg px-3.5 py-3 bg-[#17152B]/35 backdrop-blur-xs">
              <div className="text-[11px] font-medium text-[#FDE68A] tracking-wide">हार्दिक मंगलमय शुभकामना</div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-white leading-tight">
                शुभ विजया दशमी
              </div>
              <div className="mt-1.5 text-[11px] text-white/85">Hamro Design Studio</div>
              {/* Konva-style corner selection handles */}
              <span className="absolute -top-1.5 -left-1.5 h-3 w-3 rounded-full bg-white border-2 border-[#7047C6]" />
              <span className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full bg-white border-2 border-[#7047C6]" />
              <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full bg-white border-2 border-[#7047C6]" />
              <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-full bg-white border-2 border-[#7047C6]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Landing() {
  const goDashboard = useAppStore((s) => s.goDashboard)
  const openEditor = useAppStore((s) => s.openEditor)
  const loadEditorDesign = useEditorStore((s) => s.loadDesign)
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [openingSlug, setOpeningSlug] = useState<string | null>(null)

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    goDashboard({ section: 'templates', query: searchQuery.trim() })
  }

  const featuredTemplates = TEMPLATES.slice(0, 8)

  const openTemplateDirect = async (slug: string) => {
    const tpl = TEMPLATES.find((t) => t.slug === slug)
    if (!tpl || openingSlug) return
    setOpeningSlug(slug)
    try {
      const exampleValues = Object.fromEntries((tpl.fields ?? []).map((f) => [f.key, f.example]))
      const pages = tpl.fields?.length ? fillTemplateFields(tpl.pages, exampleValues) : tpl.pages
      const record = await createDesign({
        name: tpl.name,
        width: tpl.width,
        height: tpl.height,
        pages,
        source: `template:${tpl.slug}`,
      })
      openEditor(record)
      loadEditorDesign(record)
    } catch {
      toast({ title: 'Opening template library instead', variant: 'default' })
      goDashboard({ section: 'templates', category: tpl.category })
    } finally {
      setOpeningSlug(null)
    }
  }

  // Pick a real template thumbnail for each category showcase when available
  const previewForCategory = (catId: string) => {
    const match = TEMPLATES.find((t) => t.category === catId)
    if (!match) {
      if (catId === 'festival' || catId === 'gaming' || catId === 'education') {
        return TEMPLATES.find((t) => t.category === 'print' || t.category === 'logo' || t.category === 'social') ?? TEMPLATES[0]
      }
      return TEMPLATES[0]
    }
    return match
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6FB] text-[#17152B]">
      {/* ── Top Navigation Bar ── */}
      <header className="sticky top-0 z-50 border-b border-[#17152B]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-left focus-visible:outline-none whitespace-nowrap shrink-0"
            aria-label="Hamro Design Studio home"
          >
            <Logo size={32} darkText />
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5C5975]">
            <a href="#categories" className="hover:text-[#17152B] transition-colors whitespace-nowrap shrink-0">
              Categories
            </a>
            <a href="#templates" className="hover:text-[#17152B] transition-colors whitespace-nowrap shrink-0">
              Templates
            </a>
            <a href="#features" className="hover:text-[#17152B] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
          </nav>

          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xs relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C5975]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              aria-label="Search templates"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#17152B]/12 bg-[#F7F6FB] text-sm text-[#17152B] placeholder:text-[#5C5975] outline-none focus:border-[#7047C6] focus:bg-white transition-colors"
            />
          </form>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => goDashboard({ section: 'home' })}
                className="h-9 px-3.5 rounded-lg border-[#17152B]/15 text-[#17152B] hover:bg-[#F7F6FB] whitespace-nowrap shrink-0"
              >
                Dashboard
              </Button>
            ) : (
              <>
                <button
                  onClick={() => { setAuthMode('login'); setAuthOpen(true) }}
                  className="hidden sm:inline-flex text-sm font-semibold text-[#17152B] hover:text-[#7047C6] px-2.5 py-2 transition-colors whitespace-nowrap shrink-0"
                >
                  Log in
                </button>
                <button
                  onClick={() => { setAuthMode('register'); setAuthOpen(true) }}
                  className="hidden sm:inline-flex text-sm font-semibold text-[#7047C6] hover:text-[#5B35AC] px-2.5 py-2 transition-colors whitespace-nowrap shrink-0"
                >
                  Sign up
                </button>
              </>
            )}
            <Button
              size="sm"
              onClick={() => goDashboard({ openCreateModal: true })}
              className="h-9 px-4 rounded-lg bg-[#7047C6] hover:bg-[#5B35AC] text-white font-semibold whitespace-nowrap shrink-0"
            >
              Create design
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero Section ── */}
        <section className="bg-white border-b border-[#17152B]/8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-18 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 text-left">
              <div className="text-xs font-semibold text-[#7047C6] tracking-wide flex items-center gap-2">
                <span>Design Nepal. Create Anything.</span>
                <span aria-hidden="true">·</span>
                <span>हाम्रो डिजाइन, हाम्रो सिर्जना।</span>
              </div>

              <h1
                className="mt-4 font-extrabold tracking-tight text-[#17152B] leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(2.15rem, 4.2vw, 3.5rem)' }}
              >
                Your Ideas, Beautifully Designed
              </h1>

              <p className="mt-3 text-lg sm:text-xl font-semibold text-[#7047C6]">
                आफ्नो कल्पनालाई सुन्दर डिजाइनमा बदल्नुहोस्।
              </p>

              <p className="mt-4 text-base text-[#5C5975] max-w-xl leading-relaxed">
                Create stunning designs, posters, social media graphics and more with Hamro Design Studio.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  onClick={() => goDashboard({ openCreateModal: true })}
                  className="h-12 px-7 rounded-xl bg-[#7047C6] hover:bg-[#5B35AC] text-white font-semibold text-base gap-2 shadow-sm whitespace-nowrap shrink-0"
                >
                  Start Designing <ArrowRight size={17} />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => goDashboard({ section: 'templates' })}
                  className="h-12 px-6 rounded-xl border-[#17152B]/15 bg-white text-[#17152B] hover:bg-[#F7F6FB] font-semibold text-base whitespace-nowrap shrink-0"
                >
                  Explore Templates
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C5975]">
                {['Nepali & English fonts', 'Preeti to Unicode', 'Multi-layer Konva editor', 'Export PNG, PDF, SVG, MP4'].map(
                  (item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <Check size={14} className="text-[#7047C6]" /> {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <StudioCanvasShowcase />
            </div>
          </div>
        </section>

        {/* ── Popular Design Categories ── */}
        <section id="categories" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#17152B]">
                Explore templates
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5975]">
                Pick a category to jump into editable Nepali cultural, gaming, school, and social templates.
              </p>
            </div>
            <button
              onClick={() => goDashboard({ section: 'templates' })}
              className="text-sm font-semibold text-[#7047C6] hover:text-[#5B35AC] inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              Browse all templates <ArrowRight size={15} />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon
              const tpl = previewForCategory(cat.id)
              return (
                <button
                  key={cat.id}
                  onClick={() => goDashboard({ section: 'templates', category: cat.id })}
                  className="group text-left rounded-2xl border border-[#17152B]/10 bg-white overflow-hidden hover:border-[#7047C6]/50 hover:shadow-lg hover:shadow-[#7047C6]/8 transition-all"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-[#ECE9F7]">
                    {tpl ? (
                      <div className="w-full h-full flex items-center justify-center p-3" style={{ background: cat.fallbackGradient }}>
                        <div
                          className="h-full rounded-lg overflow-hidden shadow-md bg-white pointer-events-none"
                          style={{ aspectRatio: `${tpl.width} / ${tpl.height}`, maxWidth: '100%' }}
                        >
                          <DesignPreview page={tpl.pages[0]} width={tpl.width} height={tpl.height} />
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full" style={{ background: cat.fallbackGradient }} />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#17152B] group-hover:text-[#7047C6] transition-colors">
                        {cat.title}
                      </h3>
                      <Icon size={17} className="text-[#7047C6] shrink-0" />
                    </div>
                    <div className="text-xs font-medium text-[#7047C6] mt-0.5">{cat.nepali}</div>
                    <p className="text-xs text-[#5C5975] mt-1.5 leading-relaxed">{cat.desc}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* ── Featured & Trending Templates ── */}
        <section id="templates" className="bg-white border-y border-[#17152B]/8 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#17152B]">
                  Featured &amp; trending templates
                </h2>
                <p className="mt-1.5 text-sm text-[#5C5975]">
                  Every layer, font, image, and color opens ready to customize in your browser.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => goDashboard({ section: 'templates' })}
                className="rounded-xl border-[#17152B]/15 text-[#17152B] hover:bg-[#F7F6FB] self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                Open template gallery
              </Button>
            </div>

            <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {featuredTemplates.map((t) => (
                <button
                  key={t.slug}
                  onClick={() => void openTemplateDirect(t.slug)}
                  disabled={openingSlug === t.slug}
                  className="group text-left disabled:opacity-60"
                >
                  <div
                    className="relative rounded-xl overflow-hidden border border-[#17152B]/10 bg-[#ECE9F7] shadow-xs group-hover:shadow-md group-hover:border-[#7047C6]/50 transition-all"
                    style={{ aspectRatio: `${t.width} / ${t.height}` }}
                  >
                    <DesignPreview page={t.pages[0]} width={t.width} height={t.height} />
                    <div className="absolute inset-0 bg-[#17152B]/0 group-hover:bg-[#17152B]/20 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity rounded-lg bg-[#7047C6] text-white text-xs font-semibold px-3 py-1.5 shadow-sm">
                        {openingSlug === t.slug ? 'Opening…' : 'Use template'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#17152B] truncate group-hover:text-[#7047C6] transition-colors">
                    {t.name}
                  </div>
                  <div className="text-xs text-[#5C5975] tabular-nums">
                    {t.width} × {t.height} px · {t.category}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Feature Showcase ── */}
        <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#17152B]">
              Built for Nepali creators, students, gamers &amp; businesses
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5C5975]">
              Professional graphic design tools without watermarks, paywalled templates, or clunky software installs.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {STUDIO_FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[#17152B]/10 bg-white p-6"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#7047C6]/10 text-[#7047C6] flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#17152B]">{feat.title}</h3>
                  <p className="mt-1.5 text-sm text-[#5C5975] leading-relaxed">{feat.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* ── Conversion Banner ── */}
        <section className="bg-[#17152B] text-white py-14 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Ready to design your next poster, card, or banner?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75 max-w-xl mx-auto">
              Start with a blank canvas in any preset size or pick a Nepali cultural, gaming, or business template right away.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                onClick={() => goDashboard({ openCreateModal: true })}
                className="h-12 px-8 rounded-xl bg-[#7047C6] hover:bg-[#835CE0] text-white font-semibold text-base gap-2"
              >
                Start Designing <ArrowRight size={17} />
              </Button>
              {!user && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => { setAuthMode('register'); setAuthOpen(true) }}
                  className="h-12 px-7 rounded-xl border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white font-semibold text-base"
                >
                  Create Free Account
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[#17152B]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5C5975]">
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <Logo size={24} darkText />
            <span aria-hidden="true">·</span>
            <span>हाम्रो डिजाइन, हाम्रो सिर्जना।</span>
          </div>
          <div className="flex items-center gap-5 text-xs font-medium">
            <button onClick={() => goDashboard({ section: 'templates', category: 'festival' })} className="hover:text-[#17152B]">
              Festival Posters
            </button>
            <button onClick={() => goDashboard({ section: 'templates', category: 'gaming' })} className="hover:text-[#17152B]">
              Gaming
            </button>
            <button onClick={() => goDashboard({ section: 'templates', category: 'education' })} className="hover:text-[#17152B]">
              Certificates
            </button>
            <button onClick={() => goDashboard({ section: 'home' })} className="hover:text-[#17152B]">
              Dashboard
            </button>
          </div>
        </div>
      </footer>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        initialMode={authMode}
        onSuccess={() => goDashboard({ section: 'home' })}
      />
    </div>
  )
}
