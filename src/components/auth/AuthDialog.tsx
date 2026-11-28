import { useState } from 'react'
import { Loader2, ShieldCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { LogoMark } from '@/components/logo'
import { useAuth } from '@/lib/auth/client'
import { toast } from '@/hooks/use-toast'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialMode?: 'login' | 'register'
  onSuccess?: () => void
}

export function AuthDialog({ open, onOpenChange, initialMode = 'login', onSuccess }: AuthDialogProps) {
  const { loginWithGoogle } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGoogleSignIn = async () => {
    setBusy(true)
    setError(null)
    try {
      const err = await loginWithGoogle()
      if (err) {
        setError(err)
        return
      }
      toast({
        title: 'Welcome to Hamro Design Studio',
        description: 'Your designs and brand kits sync securely to your private cloud.',
      })
      onOpenChange(false)
      onSuccess?.()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl bg-white border border-[#17152B]/10 text-[#17152B] sm:max-w-[420px] p-7">
        <DialogHeader className="text-center items-center">
          <LogoMark size={48} className="mb-2 shadow-md shadow-[#7047C6]/25 rounded-2xl" />
          <DialogTitle className="text-xl font-bold tracking-tight text-[#17152B]">
            {initialMode === 'register' ? 'Create your HDS account' : 'Sign in to Hamro Design Studio'}
          </DialogTitle>
          <DialogDescription className="text-sm text-[#5C5975] mt-1">
            Save your designs, Nepali templates, brand kits, and collaborate securely across devices.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 space-y-3">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <Button
            onClick={handleGoogleSignIn}
            disabled={busy}
            className="w-full h-12 rounded-xl bg-[#7047C6] hover:bg-[#5B35AC] text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-sm"
          >
            {busy ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFFFFF"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                />
              </svg>
            )}
            Continue with Google
          </Button>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#F7F6FB] p-3 text-xs text-[#5C5975]">
            <ShieldCheck size={16} className="text-[#7047C6] shrink-0 mt-0.5" />
            <span>
              Your private designs remain strictly private to your account unless you explicitly choose to share them.
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
