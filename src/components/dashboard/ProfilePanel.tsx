'use client'

import { useState } from 'react'
import { UserRound, ShieldCheck, LogOut, Languages, Grid3X3, Sparkles } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAuth, type AuthUser } from '@/lib/auth/client'
import { toast } from '@/hooks/use-toast'

const PREF_KEY = 'hds-user-prefs-v1'

interface UserPrefs {
  defaultLanguage: 'bilingual' | 'nepali' | 'english'
  showGuidesByDefault: boolean
}

function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREF_KEY)
    if (!raw) return { defaultLanguage: 'bilingual', showGuidesByDefault: true }
    const parsed = JSON.parse(raw) as Partial<UserPrefs>
    return {
      defaultLanguage: parsed.defaultLanguage ?? 'bilingual',
      showGuidesByDefault: parsed.showGuidesByDefault ?? true,
    }
  } catch {
    return { defaultLanguage: 'bilingual', showGuidesByDefault: true }
  }
}

export function ProfilePanel({
  open,
  onOpenChange,
  user,
  onSignedOut,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  user: AuthUser
  onSignedOut?: () => void
}) {
  const { logout } = useAuth()
  const [prefs, setPrefs] = useState<UserPrefs>(() => loadPrefs())
  const [signingOut, setSigningOut] = useState(false)

  const updatePref = <K extends keyof UserPrefs>(key: K, val: UserPrefs[K]) => {
    const next = { ...prefs, [key]: val }
    setPrefs(next)
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next))
    } catch {
      /* ignore storage errors */
    }
    toast({ title: 'Workspace preference saved' })
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await logout()
      onOpenChange(false)
      onSignedOut?.()
      toast({ title: 'Signed out of Hamro Design Studio' })
    } finally {
      setSigningOut(false)
    }
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl bg-white border border-[#17152B]/10 text-[#17152B] p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-[#17152B]">Account &amp; Workspace</DialogTitle>
          <DialogDescription className="text-sm text-[#5C5975]">
            Manage your Hamro Design Studio profile and studio preferences.
          </DialogDescription>
        </DialogHeader>

        {/* Account card */}
        <div className="rounded-2xl border border-[#17152B]/10 bg-[#F7F6FB] p-4 flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full object-cover border border-[#7047C6]/30 shrink-0"
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-[#7047C6] text-white text-sm font-bold flex items-center justify-center shrink-0">
              {user.displayName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-bold text-[#17152B] flex items-center gap-1.5 truncate">
              <UserRound size={14} className="text-[#7047C6] shrink-0" />
              <span className="truncate">{user.displayName}</span>
            </div>
            {user.email && (
              <div className="text-xs text-[#5C5975] truncate">{user.email}</div>
            )}
            <div className="text-[11px] text-[#5C5975] mt-0.5">
              Member since {memberSince} · Cloud sync active
            </div>
          </div>
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-[#7047C6]/15 bg-[#7047C6]/[0.05] p-3 text-xs text-[#17152B]/80">
          <ShieldCheck size={16} className="text-[#7047C6] shrink-0 mt-0.5" />
          <span>
            Every design in <strong>My projects</strong> is strictly private to your account unless you change its sharing settings in the editor.
          </span>
        </div>

        {/* Studio Preferences */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#17152B]/10 p-3">
            <div className="flex items-center gap-2.5">
              <Languages size={16} className="text-[#7047C6] shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#17152B]">Preferred Script UI</div>
                <div className="text-[11px] text-[#5C5975]">Font picker &amp; template highlights</div>
              </div>
            </div>
            <select
              value={prefs.defaultLanguage}
              onChange={(e) => updatePref('defaultLanguage', e.target.value as UserPrefs['defaultLanguage'])}
              className="h-8 rounded-lg border border-[#17152B]/15 bg-white px-2 text-xs font-medium text-[#17152B] outline-none focus:border-[#7047C6]"
              aria-label="Preferred script UI"
            >
              <option value="bilingual">Nepali + English</option>
              <option value="nepali">नेपाली (Devanagari)</option>
              <option value="english">English</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-[#17152B]/10 p-3 cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Grid3X3 size={16} className="text-[#7047C6] shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#17152B]">Smart Snap Guides</div>
                <div className="text-[11px] text-[#5C5975]">Align elements cleanly on drag</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.showGuidesByDefault}
              onChange={(e) => updatePref('showGuidesByDefault', e.target.checked)}
              className="h-4 w-4 accent-[#7047C6]"
            />
          </label>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#17152B]/10 p-3">
            <div className="flex items-center gap-2.5">
              <Sparkles size={16} className="text-[#7047C6] shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#17152B]">Hamro Design Studio AI</div>
                <div className="text-[11px] text-[#5C5975]">Built-in copywriting, image &amp; layer tools</div>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#7047C6]">Ready</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#17152B]/10">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-[#17152B]/15 text-[#17152B]"
          >
            Close
          </Button>
          <Button
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="rounded-xl bg-[#17152B] hover:bg-[#272347] text-white gap-1.5"
          >
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
