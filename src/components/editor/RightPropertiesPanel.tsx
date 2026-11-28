'use client'

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowUp,
  Copy,
  Crop,
  Eye,
  EyeOff,
  FlipHorizontal,
  FlipVertical,
  Grid3X3,
  Lock,
  Magnet,
  Ruler,
  SlidersHorizontal,
  Trash2,
  Unlock,
  X,
} from 'lucide-react'
import { useEditorStore, currentPageData, selectedElements } from '@/store/editor-store'
import {
  TEXT_EFFECTS,
  type AnyElement,
  type ImageElement,
  type LineElement,
  type ShapeElement,
  type TextElement,
} from '@/lib/types'
import { containsDevanagari } from '@/lib/fonts/preeti'
import { ColorMenu } from './toolbar/ColorMenu'
import { FontDropdown } from './toolbar/FontDropdown'
import { cn } from '@/lib/utils'

interface RightPropertiesPanelProps {
  onClose?: () => void
  className?: string
}

export function RightPropertiesPanel({ onClose, className }: RightPropertiesPanelProps) {
  const pages = useEditorStore((s) => s.pages)
  const currentPage = useEditorStore((s) => s.currentPage)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const width = useEditorStore((s) => s.width)
  const height = useEditorStore((s) => s.height)
  const showGrid = useEditorStore((s) => s.showGrid)
  const setShowGrid = useEditorStore((s) => s.setShowGrid)
  const gridSize = useEditorStore((s) => s.gridSize)
  const setGridSize = useEditorStore((s) => s.setGridSize)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const setSnapToGrid = useEditorStore((s) => s.setSnapToGrid)
  const showRulers = useEditorStore((s) => s.showRulers)
  const toggleRulers = useEditorStore((s) => s.toggleRulers)

  const updateElements = useEditorStore((s) => s.updateElements)
  const updateElementsLive = useEditorStore((s) => s.updateElementsLive)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const setPageBackground = useEditorStore((s) => s.setPageBackground)
  const alignElements = useEditorStore((s) => s.alignElements)
  const moveLayer = useEditorStore((s) => s.moveLayer)
  const setLock = useEditorStore((s) => s.setLock)
  const setVisible = useEditorStore((s) => s.setVisible)
  const duplicateSelection = useEditorStore((s) => s.duplicateSelection)
  const deleteSelection = useEditorStore((s) => s.deleteSelection)
  const openCrop = useEditorStore((s) => s.openCrop)

  const page = currentPageData({ pages, currentPage })
  const sel = selectedElements({ pages, currentPage, selectedIds })
  const el: AnyElement | null = sel.length === 1 ? sel[0] : null

  const patchNum = (key: string, val: number, live = false) => {
    if (!Number.isFinite(val) || !selectedIds.length) return
    if (live) updateElementsLive(selectedIds, { [key]: val })
    else updateElements(selectedIds, { [key]: val })
  }

  return (
    <div className={cn('flex flex-col h-full bg-[#16181D] text-white select-none', className)}>
      {/* Header */}
      <div className="h-11 px-3.5 border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SlidersHorizontal size={14} className="text-[#A78BFA] shrink-0" />
          <span className="text-[12px] font-bold tracking-wide uppercase text-white/90 truncate">
            {el ? `${el.type} properties` : sel.length > 1 ? `${sel.length} selected` : 'Canvas & Page'}
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close properties panel"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto cv-scroll-dark p-3.5 space-y-4">
        {!sel.length ? (
          <>
            {/* Page Background */}
            <InspectorSection title="Page Background">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-white/65">Fill &amp; gradient</span>
                <ColorMenu
                  title="Page background"
                  value={page.background.type === 'solid' ? page.background.color : page.background.from}
                  gradient={
                    page.background.type === 'gradient'
                      ? { type: 'linear', from: page.background.from, to: page.background.to, angle: page.background.angle }
                      : null
                  }
                  onChange={(color, committed) => {
                    if (committed) setPageBackground({ type: 'solid', color })
                    else setPageBackground({ type: 'solid', color })
                  }}
                  onGradient={(g) => {
                    if (!g) {
                      setPageBackground({ type: 'solid', color: '#FFFFFF' })
                    } else {
                      setPageBackground({ type: 'gradient', from: g.from, to: g.to, angle: g.angle })
                    }
                  }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-white/45">
                <span>Dimensions</span>
                <span className="font-mono text-white/75">
                  {page.width ?? width} × {page.height ?? height} px
                </span>
              </div>
            </InspectorSection>

            {/* Guides & Grid */}
            <InspectorSection title="Guides, Rulers & Grid">
              <div className="space-y-2.5">
                <ToggleRow
                  icon={Ruler}
                  label="Show rulers & guides"
                  checked={showRulers}
                  onToggle={toggleRulers}
                />
                <ToggleRow
                  icon={Grid3X3}
                  label="Show alignment grid"
                  checked={showGrid}
                  onToggle={() => setShowGrid(!showGrid)}
                />
                <ToggleRow
                  icon={Magnet}
                  label="Snap to grid"
                  checked={snapToGrid}
                  onToggle={() => setSnapToGrid(!snapToGrid)}
                />
                {(showGrid || snapToGrid) && (
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11px] text-white/55 mb-1">
                      <span>Grid cell size</span>
                      <span className="tabular-nums text-white/80">{gridSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={120}
                      step={5}
                      value={gridSize}
                      onChange={(e) => setGridSize(Number(e.target.value))}
                      className="w-full accent-[#7047C6] h-1.5"
                      aria-label="Grid size"
                    />
                  </div>
                )}
              </div>
            </InspectorSection>
          </>
        ) : (
          <>
            {/* Quick Actions */}
            <div className="flex items-center justify-between gap-1 bg-white/[0.04] rounded-xl p-1.5 border border-white/[0.07]">
              <button
                onClick={() => setLock(selectedIds, !sel.every((s) => s.locked))}
                className="flex-1 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title={sel.every((s) => s.locked) ? 'Unlock' : 'Lock'}
                aria-label="Toggle lock"
              >
                {sel.every((s) => s.locked) ? <Lock size={14} className="text-amber-400" /> : <Unlock size={14} />}
              </button>
              <button
                onClick={() => setVisible(selectedIds, !sel.every((s) => s.visible))}
                className="flex-1 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title={sel.every((s) => s.visible) ? 'Hide layer' : 'Show layer'}
                aria-label="Toggle visibility"
              >
                {sel.every((s) => s.visible) ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
              {el && (
                <>
                  <button
                    onClick={() => moveLayer(el.id, 'up')}
                    className="flex-1 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    title="Bring forward"
                    aria-label="Bring forward"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => moveLayer(el.id, 'down')}
                    className="flex-1 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    title="Send backward"
                    aria-label="Send backward"
                  >
                    <ArrowDown size={14} />
                  </button>
                </>
              )}
              <button
                onClick={duplicateSelection}
                className="flex-1 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title="Duplicate (Ctrl+D)"
                aria-label="Duplicate selection"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={deleteSelection}
                className="flex-1 h-8 rounded-lg flex items-center justify-center text-red-400/80 hover:text-red-300 hover:bg-red-500/15 transition-colors"
                title="Delete"
                aria-label="Delete selection"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Alignment */}
            <InspectorSection title="Align to Page">
              <div className="grid grid-cols-6 gap-1">
                {[
                  { mode: 'left' as const, icon: AlignStartVertical, label: 'Align left' },
                  { mode: 'cx' as const, icon: AlignCenterVertical, label: 'Align center' },
                  { mode: 'right' as const, icon: AlignEndVertical, label: 'Align right' },
                  { mode: 'top' as const, icon: AlignStartHorizontal, label: 'Align top' },
                  { mode: 'cy' as const, icon: AlignCenterHorizontal, label: 'Align middle' },
                  { mode: 'bottom' as const, icon: AlignEndHorizontal, label: 'Align bottom' },
                ].map((a) => (
                  <button
                    key={a.mode}
                    onClick={() => alignElements(selectedIds, a.mode)}
                    className="h-8 rounded-lg bg-white/[0.05] hover:bg-[#7047C6]/40 text-white/75 hover:text-white flex items-center justify-center transition-colors"
                    title={a.label}
                    aria-label={a.label}
                  >
                    <a.icon size={14} />
                  </button>
                ))}
              </div>
            </InspectorSection>

            {/* Position, Size & Rotation */}
            {el && (
              <InspectorSection title="Transform">
                <div className="grid grid-cols-2 gap-2">
                  <NumField label="X" value={Math.round(el.x)} onChange={(v) => patchNum('x', v)} />
                  <NumField label="Y" value={Math.round(el.y)} onChange={(v) => patchNum('y', v)} />
                  <NumField label="W" value={Math.round(el.width)} min={4} onChange={(v) => patchNum('width', Math.max(4, v))} />
                  <NumField label="H" value={Math.round(el.height)} min={4} onChange={(v) => patchNum('height', Math.max(4, v))} />
                  <NumField label="Rot °" value={Math.round(el.rotation)} min={-360} max={360} onChange={(v) => patchNum('rotation', v)} />
                  <NumField label="Op %" value={Math.round(el.opacity * 100)} min={0} max={100} onChange={(v) => patchNum('opacity', Math.max(0, Math.min(1, v / 100)))} />
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] text-white/55 w-14 shrink-0">Opacity</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(el.opacity * 100)}
                    onPointerDown={() => pushHistory()}
                    onChange={(e) => patchNum('opacity', Number(e.target.value) / 100, true)}
                    className="flex-1 accent-[#7047C6] h-1.5"
                    aria-label="Opacity"
                  />
                  <span className="text-[11px] tabular-nums text-white/75 w-8 text-right">{Math.round(el.opacity * 100)}%</span>
                </div>
              </InspectorSection>
            )}

            {/* Text Properties */}
            {el?.type === 'text' && (
              <TextInspector el={el as TextElement} updateElements={updateElements} updateElementsLive={updateElementsLive} pushHistory={pushHistory} />
            )}

            {/* Shape & Line Appearance */}
            {el && ['rect', 'ellipse', 'triangle', 'star', 'polygon', 'path'].includes(el.type) && (
              <ShapeInspector el={el as ShapeElement} updateElements={updateElements} updateElementsLive={updateElementsLive} pushHistory={pushHistory} />
            )}

            {el?.type === 'line' && (
              <LineInspector el={el as LineElement} updateElements={updateElements} />
            )}

            {/* Image Properties */}
            {el?.type === 'image' && (
              <ImageInspector el={el as ImageElement} updateElements={updateElements} updateElementsLive={updateElementsLive} pushHistory={pushHistory} onCrop={() => openCrop(el.id)} />
            )}

            {/* Shadow */}
            {el && (
              <InspectorSection title="Drop Shadow">
                <label className="flex items-center justify-between text-[12px] text-white/75 cursor-pointer">
                  <span>Enable shadow</span>
                  <input
                    type="checkbox"
                    checked={Boolean(el.shadow?.enabled)}
                    onChange={(e) =>
                      updateElements([el.id], {
                        shadow: {
                          color: el.shadow?.color ?? 'rgba(0,0,0,0.35)',
                          blur: el.shadow?.blur ?? 14,
                          offsetX: el.shadow?.offsetX ?? 0,
                          offsetY: el.shadow?.offsetY ?? 6,
                          enabled: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#7047C6] w-4 h-4 rounded"
                  />
                </label>
                {el.shadow?.enabled && (
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-white/55">Color</span>
                      <ColorMenu
                        title="Shadow colour"
                        value={el.shadow.color}
                        onChange={(color, committed) => {
                          const next = { ...el.shadow, color }
                          if (committed) updateElements([el.id], { shadow: next })
                          else updateElementsLive([el.id], { shadow: next })
                        }}
                      />
                    </div>
                    <SliderRow
                      label="Blur"
                      value={el.shadow.blur}
                      min={0}
                      max={60}
                      onStart={pushHistory}
                      onLive={(v) => updateElementsLive([el.id], { shadow: { ...el.shadow, blur: v } })}
                      onCommit={(v) => updateElements([el.id], { shadow: { ...el.shadow, blur: v } })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <NumField
                        label="X off"
                        value={Math.round(el.shadow.offsetX)}
                        onChange={(v) => updateElements([el.id], { shadow: { ...el.shadow, offsetX: v } })}
                      />
                      <NumField
                        label="Y off"
                        value={Math.round(el.shadow.offsetY)}
                        onChange={(v) => updateElements([el.id], { shadow: { ...el.shadow, offsetY: v } })}
                      />
                    </div>
                  </div>
                )}
              </InspectorSection>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function TextInspector({
  el,
  updateElements,
  updateElementsLive,
  pushHistory,
}: {
  el: TextElement
  updateElements: (ids: string[], patch: Record<string, unknown>) => void
  updateElementsLive: (ids: string[], patch: Record<string, unknown>) => void
  pushHistory: () => void
}) {
  const isNepali = containsDevanagari(el.text)
  return (
    <InspectorSection title="Typography">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <FontDropdown value={el.fontFamily} onChange={(fontFamily) => updateElements([el.id], { fontFamily })} />
          <ColorMenu
            title="Text colour"
            value={el.fill}
            gradient={el.fillGradient}
            onChange={(fill, committed) =>
              committed
                ? updateElements([el.id], { fill, fillGradient: null })
                : updateElementsLive([el.id], { fill, fillGradient: null })
            }
            onGradient={(fillGradient, committed) =>
              committed
                ? updateElements([el.id], { fillGradient })
                : updateElementsLive([el.id], { fillGradient })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <NumField
            label="Size"
            value={Math.round(el.fontSize)}
            min={6}
            max={400}
            onChange={(v) => updateElements([el.id], { fontSize: Math.max(6, Math.min(400, v)) })}
          />
          <NumField
            label="Line"
            value={Number(el.lineHeight.toFixed(2))}
            min={0.6}
            max={3}
            step={0.05}
            onChange={(v) => updateElements([el.id], { lineHeight: Math.max(0.6, Math.min(3, v)) })}
          />
        </div>

        <div className="flex gap-1">
          {[
            { label: 'B', active: el.bold, onClick: () => updateElements([el.id], { bold: !el.bold }), cls: 'font-bold' },
            { label: 'I', active: el.italic, onClick: () => updateElements([el.id], { italic: !el.italic }), cls: 'italic' },
            { label: 'U', active: el.underline, onClick: () => updateElements([el.id], { underline: !el.underline }), cls: 'underline' },
            { label: 'AA', active: el.uppercase, onClick: () => updateElements([el.id], { uppercase: !el.uppercase }), cls: 'text-[10px]' },
          ].map((b) => (
            <button
              key={b.label}
              onClick={b.onClick}
              className={cn(
                'flex-1 h-8 rounded-lg text-[12px] transition-colors border',
                b.cls,
                b.active
                  ? 'bg-[#7047C6]/35 border-[#7047C6] text-white'
                  : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white'
              )}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {(['left', 'center', 'right', 'justify'] as const).map((align) => (
            <button
              key={align}
              onClick={() => updateElements([el.id], { align })}
              className={cn(
                'flex-1 h-7 rounded-lg text-[10px] font-semibold capitalize border transition-colors',
                el.align === align
                  ? 'bg-[#7047C6]/35 border-[#7047C6] text-white'
                  : 'bg-white/[0.04] border-white/10 text-white/60 hover:text-white'
              )}
            >
              {align}
            </button>
          ))}
        </div>

        {isNepali ? (
          <div className="text-[10px] text-[#C4B5FD] bg-[#7047C6]/15 border border-[#7047C6]/30 rounded-lg px-2.5 py-1.5">
            Letter spacing locked at 0px to preserve Nepali Devanagari matras.
          </div>
        ) : (
          <SliderRow
            label="Spacing"
            value={el.letterSpacing}
            min={-5}
            max={40}
            onStart={pushHistory}
            onLive={(v) => updateElementsLive([el.id], { letterSpacing: v })}
            onCommit={(v) => updateElements([el.id], { letterSpacing: v })}
          />
        )}

        <div>
          <span className="text-[11px] text-white/55 block mb-1.5">Text effects</span>
          <div className="grid grid-cols-3 gap-1">
            {TEXT_EFFECTS.slice(0, 6).map((fx) => (
              <button
                key={fx.id}
                onClick={() => updateElements([el.id], { effect: fx.id })}
                className={cn(
                  'h-7 rounded-lg text-[10px] font-semibold border transition-colors',
                  (el.effect ?? 'none') === fx.id
                    ? 'bg-[#7047C6]/35 border-[#7047C6] text-white'
                    : 'bg-white/[0.04] border-white/10 text-white/65 hover:text-white'
                )}
              >
                {fx.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </InspectorSection>
  )
}

function ShapeInspector({
  el,
  updateElements,
  updateElementsLive,
  pushHistory,
}: {
  el: ShapeElement
  updateElements: (ids: string[], patch: Record<string, unknown>) => void
  updateElementsLive: (ids: string[], patch: Record<string, unknown>) => void
  pushHistory: () => void
}) {
  return (
    <InspectorSection title="Shape Fill & Stroke">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-white/65">Fill colour</span>
          <ColorMenu
            title="Shape fill"
            value={el.fill}
            gradient={el.fillGradient}
            onChange={(fill, committed) =>
              committed
                ? updateElements([el.id], { fill, fillGradient: null })
                : updateElementsLive([el.id], { fill, fillGradient: null })
            }
            onGradient={(fillGradient, committed) =>
              committed
                ? updateElements([el.id], { fillGradient })
                : updateElementsLive([el.id], { fillGradient })
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-white/65">Border colour</span>
          <ColorMenu
            title="Border colour"
            value={el.stroke || '#FFFFFF'}
            onChange={(stroke, committed) =>
              committed
                ? updateElements([el.id], { stroke })
                : updateElementsLive([el.id], { stroke })
            }
          />
        </div>
        <SliderRow
          label="Stroke"
          value={el.strokeWidth}
          min={0}
          max={40}
          onStart={pushHistory}
          onLive={(v) => updateElementsLive([el.id], { strokeWidth: v })}
          onCommit={(v) => updateElements([el.id], { strokeWidth: v })}
        />
        {el.type === 'rect' && (
          <SliderRow
            label="Radius"
            value={el.cornerRadius}
            min={0}
            max={200}
            onStart={pushHistory}
            onLive={(v) => updateElementsLive([el.id], { cornerRadius: v })}
            onCommit={(v) => updateElements([el.id], { cornerRadius: v })}
          />
        )}
      </div>
    </InspectorSection>
  )
}

function LineInspector({
  el,
  updateElements,
}: {
  el: LineElement
  updateElements: (ids: string[], patch: Record<string, unknown>) => void
}) {
  return (
    <InspectorSection title="Line Style">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-white/65">Line colour</span>
          <ColorMenu
            title="Line colour"
            value={el.stroke}
            onChange={(stroke) => updateElements([el.id], { stroke })}
          />
        </div>
        <NumField
          label="Width"
          value={el.strokeWidth}
          min={1}
          max={48}
          onChange={(v) => updateElements([el.id], { strokeWidth: Math.max(1, v) })}
        />
        <div className="flex gap-1.5">
          <button
            onClick={() => updateElements([el.id], { dashed: !el.dashed })}
            className={cn(
              'flex-1 h-8 rounded-lg text-[11px] font-semibold border transition-colors',
              el.dashed ? 'bg-[#7047C6]/35 border-[#7047C6] text-white' : 'bg-white/[0.04] border-white/10 text-white/70'
            )}
          >
            Dashed
          </button>
          <button
            onClick={() => updateElements([el.id], { arrowEnd: !el.arrowEnd })}
            className={cn(
              'flex-1 h-8 rounded-lg text-[11px] font-semibold border transition-colors',
              el.arrowEnd ? 'bg-[#7047C6]/35 border-[#7047C6] text-white' : 'bg-white/[0.04] border-white/10 text-white/70'
            )}
          >
            Arrow end
          </button>
        </div>
      </div>
    </InspectorSection>
  )
}

function ImageInspector({
  el,
  updateElements,
  updateElementsLive,
  pushHistory,
  onCrop,
}: {
  el: ImageElement
  updateElements: (ids: string[], patch: Record<string, unknown>) => void
  updateElementsLive: (ids: string[], patch: Record<string, unknown>) => void
  pushHistory: () => void
  onCrop: () => void
}) {
  return (
    <InspectorSection title="Image Adjustments">
      <div className="space-y-2.5">
        <div className="flex gap-1.5">
          <button
            onClick={onCrop}
            className="flex-1 h-8 rounded-lg bg-[#7047C6]/25 hover:bg-[#7047C6]/45 border border-[#7047C6]/50 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Crop size={13} /> Crop
          </button>
          <button
            onClick={() => updateElements([el.id], { flipH: !el.flipH })}
            className={cn(
              'w-9 h-8 rounded-lg border flex items-center justify-center transition-colors',
              el.flipH ? 'bg-[#7047C6]/35 border-[#7047C6] text-white' : 'bg-white/[0.04] border-white/10 text-white/70'
            )}
            title="Flip horizontal"
            aria-label="Flip horizontal"
          >
            <FlipHorizontal size={14} />
          </button>
          <button
            onClick={() => updateElements([el.id], { flipV: !el.flipV })}
            className={cn(
              'w-9 h-8 rounded-lg border flex items-center justify-center transition-colors',
              el.flipV ? 'bg-[#7047C6]/35 border-[#7047C6] text-white' : 'bg-white/[0.04] border-white/10 text-white/70'
            )}
            title="Flip vertical"
            aria-label="Flip vertical"
          >
            <FlipVertical size={14} />
          </button>
        </div>

        <SliderRow
          label="Radius"
          value={el.radius ?? 0}
          min={0}
          max={200}
          onStart={pushHistory}
          onLive={(v) => updateElementsLive([el.id], { radius: v })}
          onCommit={(v) => updateElements([el.id], { radius: v })}
        />
        <SliderRow
          label="Bright"
          value={el.brightness ?? 0}
          min={-50}
          max={50}
          onStart={pushHistory}
          onLive={(v) => updateElementsLive([el.id], { brightness: v })}
          onCommit={(v) => updateElements([el.id], { brightness: v })}
        />
        <SliderRow
          label="Contrast"
          value={el.contrast ?? 0}
          min={-50}
          max={50}
          onStart={pushHistory}
          onLive={(v) => updateElementsLive([el.id], { contrast: v })}
          onCommit={(v) => updateElements([el.id], { contrast: v })}
        />
        <SliderRow
          label="Saturate"
          value={el.saturation ?? 0}
          min={-100}
          max={100}
          onStart={pushHistory}
          onLive={(v) => updateElementsLive([el.id], { saturation: v })}
          onCommit={(v) => updateElements([el.id], { saturation: v })}
        />
      </div>
    </InspectorSection>
  )
}

function InspectorSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
      <div className="text-[11px] font-bold uppercase tracking-wider text-white/50 mb-2.5">{title}</div>
      {children}
    </div>
  )
}

function NumField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (val: number) => void
}) {
  return (
    <label className="flex items-center gap-1.5 h-8 rounded-lg bg-white/[0.05] border border-white/10 px-2 focus-within:border-[#7047C6]">
      <span className="text-[10px] font-semibold text-white/45 w-7 shrink-0">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full bg-transparent text-[12px] text-white outline-none tabular-nums text-right"
      />
    </label>
  )
}

function SliderRow({
  label,
  value,
  min,
  max,
  onStart,
  onLive,
  onCommit,
}: {
  label: string
  value: number
  min: number
  max: number
  onStart: () => void
  onLive: (val: number) => void
  onCommit: (val: number) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-white/55 w-14 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onPointerDown={onStart}
        onChange={(e) => onLive(Number(e.target.value))}
        onPointerUp={(e) => onCommit(Number((e.target as HTMLInputElement).value))}
        className="flex-1 accent-[#7047C6] h-1.5"
        aria-label={label}
      />
      <span className="text-[11px] tabular-nums text-white/75 w-8 text-right">{Math.round(value)}</span>
    </div>
  )
}

function ToggleRow({
  icon: Icon,
  label,
  checked,
  onToggle,
}: {
  icon: typeof Ruler
  label: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between py-1 text-left text-[12px] text-white/75 hover:text-white"
    >
      <span className="flex items-center gap-2">
        <Icon size={13} className={checked ? 'text-[#A78BFA]' : 'text-white/40'} />
        {label}
      </span>
      <span
        className={cn(
          'w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center',
          checked ? 'bg-[#7047C6] justify-end' : 'bg-white/15 justify-start'
        )}
      >
        <span className="w-3.5 h-3.5 rounded-full bg-white" />
      </span>
    </button>
  )
}
