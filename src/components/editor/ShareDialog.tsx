'use client'

import { Link2, Check, Copy, Eye, Lock, Globe, Users, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useEditorStore } from '@/store/editor-store'
import { designShareUrl } from '@/lib/design-url'
import { saveDesignDoc } from '@/lib/firestore-service'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const SHARE_MODES = [
  {
    id: 'private' as const,
    label: 'Only you (Private)',
    desc: 'Only your account can open or edit this design.',
    icon: Lock,
  },
  {
    id: 'view' as const,
    label: 'Anyone with link can view',
    desc: 'Signed-in visitors with the link can inspect the design read-only.',
    icon: Globe,
  },
  {
    id: 'edit' as const,
    label: 'Collaborators can edit',
    desc: 'Shared team members with permission can co-edit this design.',
    icon: Users,
  },
]

export function ShareDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const designId = useEditorStore((s) => s.designId)
  const designName = useEditorStore((s) => s.designName)
  const readOnly = useEditorStore((s) => s.readOnly)
  const shareMode = useEditorStore((s) => s.shareMode)
  const setShareMode = useEditorStore((s) => s.setShareMode)
  const [copied, setCopied] = useState(false)
  const [savingMode, setSavingMode] = useState(false)

  const link = designId ? designShareUrl(designId) : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast({ title: 'Share link copied to clipboard' })
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast({ title: 'Could not copy — select and copy manually', description: link })
    }
  }

  const updateVisibility = async (mode: 'private' | 'view' | 'edit') => {
    if (!designId || readOnly || savingMode || mode === shareMode) return
    setSavingMode(true)
    const prev = shareMode
    setShareMode(mode)
    try {
      await saveDesignDoc(designId, { shareMode: mode })
      toast({ title: 'Sharing access updated' })
    } catch {
      setShareMode(prev)
      toast({ title: 'Could not update sharing access', variant: 'destructive' })
    } finally {
      setSavingMode(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[28px] bg-[#17152B] border-white/10 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            Share “{designName || 'Untitled design'}”
          </DialogTitle>
          <DialogDescription className="text-white/60">
            Invite others to view or collaborate on your Hamro Design Studio project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-white/75 flex items-center justify-between">
              <span>Access level</span>
              {savingMode && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#02C0CC]">
                  <Loader2 size={11} className="animate-spin" /> Saving…
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              {SHARE_MODES.map((m) => {
                const Icon = m.icon
                const active = shareMode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={readOnly || savingMode}
                    onClick={() => void updateVisibility(m.id)}
                    className={cn(
                      'w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-all',
                      active
                        ? 'border-[#7047C6] bg-[#7047C6]/15 text-white'
                        : 'border-white/10 bg-white/[0.03] text-white/75 hover:bg-white/[0.06]',
                      readOnly && 'opacity-60 cursor-not-allowed',
                    )}
                  >
                    <Icon size={16} className={cn('mt-0.5 shrink-0', active ? 'text-[#A78BFA]' : 'text-white/45')} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold leading-tight">{m.label}</div>
                      <div className="text-[11px] text-white/50 mt-0.5 leading-snug">{m.desc}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 pl-3 pr-1.5 py-1.5 h-12">
            <Link2 size={16} className="text-white/50 shrink-0" />
            <input
              readOnly
              value={link}
              className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-white/80 truncate"
              aria-label="Share link"
              onFocus={(e) => e.currentTarget.select()}
            />
            <Button className="btn-cv h-9 px-4 shrink-0 gap-1.5" onClick={() => void copy()}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </div>

          {readOnly && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5 text-[11px] text-amber-200/90">
              <Eye size={13} className="shrink-0 mt-0.5" />
              <span>You are viewing this design read-only. Only the owner can change sharing permissions.</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
