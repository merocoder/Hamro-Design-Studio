'use client'

import { useMemo, useState } from 'react'
import { Heading1, Heading2, Type as TypeIcon, Plus, Sparkles, BookMarked, Languages, Copy, ArrowRight } from 'lucide-react'
import { addText, addTextStyled } from '../add-element'
import { FONT_STYLES } from '@/lib/editor-utils'
import { useEditorStore, selectedElements } from '@/store/editor-store'
import { preetiToUnicode } from '@/lib/fonts/preeti'
import { ensureFontLoaded } from '@/lib/fonts/loader'
import { toast } from '@/hooks/use-toast'
import { PanelShell } from './panel-shell'

export function TextPanel() {
  const brand = useEditorStore((s) => s.brand)
  const pages = useEditorStore((s) => s.pages)
  const currentPage = useEditorStore((s) => s.currentPage)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const updateElements = useEditorStore((s) => s.updateElements)

  const [preetiOpen, setPreetiOpen] = useState(false)
  const [preetiInput, setPreetiInput] = useState('gd:t] g]kfn')

  const unicodeOutput = useMemo(() => preetiToUnicode(preetiInput), [preetiInput])
  const selectedText = useMemo(
    () => selectedElements({ pages, currentPage, selectedIds }).find((e) => e.type === 'text'),
    [pages, currentPage, selectedIds]
  )

  const insertUnicode = () => {
    const text = unicodeOutput.trim()
    if (!text) return
    ensureFontLoaded('Noto Sans Devanagari')
    addTextStyled({
      text,
      fontFamily: 'Noto Sans Devanagari',
      fontSize: 48,
      letterSpacing: 0,
      width: 720,
    })
    toast({ title: 'Inserted Nepali Unicode text' })
  }

  const applyToSelected = () => {
    const text = unicodeOutput.trim()
    if (!text || !selectedText) return
    ensureFontLoaded('Noto Sans Devanagari')
    updateElements([selectedText.id], {
      text,
      fontFamily: 'Noto Sans Devanagari',
      letterSpacing: 0,
    })
    toast({ title: 'Applied Nepali text to selected layer' })
  }

  const copyUnicode = async () => {
    if (!unicodeOutput.trim()) return
    try {
      await navigator.clipboard.writeText(unicodeOutput)
      toast({ title: 'Copied Nepali Unicode text' })
    } catch {
      toast({ title: 'Ready to paste', description: unicodeOutput })
    }
  }

  return (
    <PanelShell title="Text" subtitle="Click to add — supports Nepali Devanagari & English typography.">
      <button
        onClick={() => addText('body')}
        className="w-full h-11 rounded-full bg-[#7047C6] hover:bg-[#825AE0] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors mt-1 shadow-lg shadow-[#7047C6]/25"
        aria-label="Add a text box"
      >
        <Plus size={16} /> Add a text box
      </button>

      <div className="flex gap-2 mt-2">
        <button
          className="flex-1 h-10 rounded-xl border border-white/12 bg-white/[0.05] hover:bg-white/10 text-[12px] font-semibold flex items-center justify-center gap-1.5 text-white/85 transition-colors"
          onClick={() => addTextStyled({ text: 'हाम्रो डिजाइन, हाम्रो सिर्जना।', fontSize: 34, fontFamily: 'Noto Sans Devanagari', letterSpacing: 0, width: 680 })}
          aria-label="Add Nepali sample text"
        >
          <Sparkles size={13} className="text-[#A78BFA]" /> नेपाली टेक्स्ट
        </button>
        <button
          className="flex-1 h-10 rounded-xl border border-white/12 bg-white/[0.05] hover:bg-white/10 text-[12px] font-semibold flex items-center justify-center gap-1.5 text-white/85 transition-colors"
          onClick={() => setPreetiOpen((v) => !v)}
          aria-expanded={preetiOpen}
          aria-label="Preeti to Unicode converter"
        >
          <Languages size={13} className="text-[#02C0CC]" /> Preeti → Unicode
        </button>
      </div>

      {/* Preeti -> Unicode Nepali Converter */}
      {preetiOpen && (
        <div className="mt-3 rounded-xl border border-[#7047C6]/40 bg-[#7047C6]/10 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-white/85">
              Preeti → Unicode (नेपाली)
            </span>
            <span className="text-[10px] text-white/45">e.g. gd:t] → नमस्ते</span>
          </div>
          <textarea
            value={preetiInput}
            onChange={(e) => setPreetiInput(e.target.value)}
            rows={2}
            placeholder="Type or paste Preeti text here…"
            className="w-full rounded-lg bg-[#16181D] border border-white/10 px-2.5 py-2 text-[12px] text-white placeholder:text-white/35 outline-none focus:border-[#7047C6] resize-none font-mono"
            aria-label="Preeti input"
          />
          <div
            className="min-h-[42px] rounded-lg bg-white/[0.06] border border-white/10 px-2.5 py-2 text-[15px] text-white leading-snug break-words"
            style={{ fontFamily: 'Noto Sans Devanagari' }}
            aria-label="Nepali Unicode output"
          >
            {unicodeOutput || <span className="text-white/30 text-[12px]">Unicode preview…</span>}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={insertUnicode}
              className="flex-1 h-8 rounded-lg bg-[#7047C6] hover:bg-[#825AE0] text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              Insert text <ArrowRight size={11} />
            </button>
            {selectedText && (
              <button
                onClick={applyToSelected}
                className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors"
              >
                Apply selected
              </button>
            )}
            <button
              onClick={() => void copyUnicode()}
              className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
              aria-label="Copy Nepali Unicode"
            >
              <Copy size={11} /> Copy
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2 mt-5">
        <button
          onClick={() => addText('heading')}
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 hover:border-[#7047C6] hover:bg-[#7047C6]/10 transition-all flex items-center gap-3"
          aria-label="Add a heading"
        >
          <Heading1 size={20} className="text-white/50" />
          <span style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26 }} className="leading-none text-white">Add a heading</span>
        </button>
        <button
          onClick={() => addText('subheading')}
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 hover:border-[#7047C6] hover:bg-[#7047C6]/10 transition-all flex items-center gap-3"
          aria-label="Add a subheading"
        >
          <Heading2 size={18} className="text-white/50" />
          <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 19 }} className="leading-none text-white">Add a subheading</span>
        </button>
        <button
          onClick={() => addText('body')}
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 hover:border-[#7047C6] hover:bg-[#7047C6]/10 transition-all flex items-center gap-3"
          aria-label="Add body text"
        >
          <TypeIcon size={16} className="text-white/50" />
          <span style={{ fontFamily: 'Poppins', fontSize: 15 }} className="leading-none text-white/90">Add a little bit of body text</span>
        </button>
      </div>

      <h4 className="mt-6 mb-3 text-xs font-semibold text-white/50 uppercase tracking-wide">Font combinations</h4>
      <div className="grid grid-cols-2 gap-2.5">
        {FONT_STYLES.map((style) => {
          const isNepali = Boolean(style.nepaliSample)
          return (
            <button
              key={style.id}
              onClick={() => {
                ensureFontLoaded(style.heading.family)
                ensureFontLoaded(style.body.family)
                addTextStyled({
                  text: isNepali ? 'शुभकामना सन्देश' : style.name.replace(/&/g, 'and'),
                  fontFamily: style.heading.family,
                  bold: style.heading.weight >= 700,
                  fontSize: style.heading.size,
                  letterSpacing: 0,
                  width: 720,
                })
                addTextStyled({
                  text: isNepali ? 'आफ्नो कल्पनालाई सुन्दर डिजाइनमा बदल्नुहोस्।' : 'Pair it with a clean, readable body font.',
                  fontFamily: style.body.family,
                  bold: false,
                  fontSize: style.body.size,
                  letterSpacing: 0,
                  width: 640,
                  y: undefined,
                })
              }}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 hover:border-[#7047C6] hover:bg-[#7047C6]/10 transition-all text-left"
              aria-label={`Add ${style.name} font pairing`}
            >
              <div
                style={{ fontFamily: style.heading.family, fontWeight: style.heading.weight, fontSize: isNepali ? 18 : 21, lineHeight: 1.2 }}
                className="truncate text-white"
              >
                {isNepali ? 'नेपाली नमूना' : style.name.split(' ')[0]}
              </div>
              <div
                style={{ fontFamily: style.body.family, fontWeight: style.body.weight, fontSize: 12, lineHeight: 1.4 }}
                className="mt-1 text-white/55 truncate"
              >
                {isNepali ? style.name : 'Body text sample'}
              </div>
            </button>
          )
        })}
      </div>

      {/* brand kit section */}
      <div className="mt-6 rounded-xl border border-white/10 overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-white/[0.04]">
          <BookMarked size={13} className="text-white/60" />
          <span className="text-[11px] font-bold uppercase tracking-wide text-white/70">Brand Kit</span>
        </div>
        <div className="p-3 flex items-center gap-3">
          <span
            className="text-white truncate"
            style={{ fontFamily: brand.headingFont, fontWeight: 800, fontSize: 18 }}
          >
            {brand.headingFont}
          </span>
          <span className="text-white/40 text-[11px]">+ body font</span>
          <button
            className="ml-auto h-8 px-3 rounded-lg bg-white/10 hover:bg-[#7047C6] text-[11px] font-semibold text-white transition-colors shrink-0"
            onClick={() => {
              ensureFontLoaded(brand.headingFont)
              ensureFontLoaded(brand.bodyFont)
              addTextStyled({ text: 'Brand heading sample', fontFamily: brand.headingFont, bold: true, fontSize: 64, width: 700 })
              addTextStyled({ text: 'And its matching brand body font.', fontFamily: brand.bodyFont, fontSize: 26, width: 620 })
            }}
            aria-label="Add brand font pair"
          >
            Use
          </button>
        </div>
      </div>
    </PanelShell>
  )
}
