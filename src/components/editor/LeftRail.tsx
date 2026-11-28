'use client'

import { useMemo } from 'react'
import {
  LayoutTemplate,
  Shapes,
  Type,
  Upload,
  Palette,
  Layers,
  Wrench,
  FolderOpen,
  LayoutGrid,
  BookMarked,
  Image,
  Video,
  AudioLines,
  Sparkles,
} from 'lucide-react'
import { useEditorStore, type PanelId } from '@/store/editor-store'
import { cn } from '@/lib/utils'
import { useStockVideo } from '@/hooks/use-stock-video'
import { Tip } from './tooltip'

interface RailItem {
  key: string
  panelId: Exclude<PanelId, null>
  appId?: string
  label: string
  icon: typeof LayoutTemplate
}

const RAIL_ITEMS: RailItem[] = [
  { key: 'templates', panelId: 'templates', label: 'Templates', icon: LayoutTemplate },
  { key: 'elements', panelId: 'elements', label: 'Elements', icon: Shapes },
  { key: 'text', panelId: 'text', label: 'Text', icon: Type },
  { key: 'uploads', panelId: 'uploads', label: 'Uploads', icon: Upload },
  { key: 'photos', panelId: 'photos', label: 'Photos', icon: Image },
  { key: 'background', panelId: 'background', label: 'Background', icon: Palette },
  { key: 'layers', panelId: 'layers', label: 'Layers', icon: Layers },
  { key: 'projects', panelId: 'projects', label: 'Projects', icon: FolderOpen },
  { key: 'brand', panelId: 'brand', label: 'Brand Kit', icon: BookMarked },
  { key: 'ai-tools', panelId: 'apps', appId: 'ai', label: 'AI Tools', icon: Sparkles },
  { key: 'apps', panelId: 'apps', label: 'Apps', icon: LayoutGrid },
  { key: 'videos', panelId: 'videos', label: 'Videos', icon: Video },
  { key: 'audio', panelId: 'audio', label: 'Audio', icon: AudioLines },
  { key: 'tools', panelId: 'tools', label: 'Tools', icon: Wrench },
]

export function LeftRail({ vertical = true }: { vertical?: boolean }) {
  const panel = useEditorStore((s) => s.panel)
  const activeAppId = useEditorStore((s) => s.activeAppId)
  const setPanel = useEditorStore((s) => s.setPanel)
  const openAppPanel = useEditorStore((s) => s.openAppPanel)

  const stockVideo = useStockVideo()
  const items = useMemo(
    () => (stockVideo.available ? RAIL_ITEMS : RAIL_ITEMS.filter((p) => p.panelId !== 'videos')),
    [stockVideo.available],
  )

  return (
    <nav
      className={cn(
        'bg-[#17152B] shrink-0 z-30 border-r border-white/[0.08]',
        vertical
          ? 'w-[74px] flex flex-col items-center py-1.5 gap-0.5 overflow-y-auto cv-scroll-dark'
          : 'flex items-center px-2 h-14 gap-1 overflow-x-auto cv-scroll-dark'
      )}
      aria-label="Editor tools"
    >
      {items.map((p) => {
        const active = p.appId
          ? panel === 'apps' && activeAppId === p.appId
          : panel === p.panelId && !(p.panelId === 'apps' && activeAppId === 'ai')
        return (
          <Tip key={p.key} label={p.label} side={vertical ? 'right' : 'top'}>
            <button
              onClick={() => (p.appId ? openAppPanel(p.appId) : setPanel(p.panelId))}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors text-white/60 hover:text-white shrink-0',
                vertical ? 'w-[64px] h-[60px] rounded-xl' : 'px-3 h-11 rounded-xl',
                active && 'bg-[#7047C6]/25 text-white border border-[#7047C6]/50'
              )}
              aria-label={p.label}
              aria-pressed={active}
            >
              <p.icon size={20} strokeWidth={active ? 2.2 : 1.85} className={active ? 'text-[#C4B5FD]' : undefined} />
              <span className="text-[10px] font-medium leading-none truncate max-w-[60px]">{p.label}</span>
            </button>
          </Tip>
        )
      })}
    </nav>
  )
}
