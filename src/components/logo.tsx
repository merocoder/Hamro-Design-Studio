import { cn } from '@/lib/utils'

/** Hamro Design Studio (HDS) logo mark: Letter H + design canvas frame + creative spark */
export function LogoMark({ className, size = 36 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hds-logo-grad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7047C6" />
          <stop offset="1" stopColor="#4B2B99" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#hds-logo-grad)" />
      {/* inner design canvas frame */}
      <rect x="11" y="11" width="42" height="42" rx="10" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" />
      {/* geometric letter H */}
      <path
        d="M21 19V45M43 19V45M21 32H43"
        stroke="#FFFFFF"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* creative spark */}
      <path
        d="M47 13L48.6 16.4L52 18L48.6 19.6L47 23L45.4 19.6L42 18L45.4 16.4L47 13Z"
        fill="#FFD166"
      />
    </svg>
  )
}

/** Full Hamro Design Studio wordmark lockup */
export function Logo({
  className,
  size = 32,
  darkText = false,
  compact = false,
}: {
  className?: string
  size?: number
  darkText?: boolean
  compact?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0', className)}>
      <LogoMark size={size} />
      <span
        className={cn(
          'font-bold tracking-tight leading-none',
          darkText ? 'text-[#17152B]' : 'text-white',
        )}
        style={{ fontSize: Math.round(size * 0.54) }}
      >
        {compact ? 'HDS' : 'Hamro Design Studio'}
      </span>
    </span>
  )
}

/** Branded HDS loading screen */
export function HdsLoadingScreen({ label = 'Loading Hamro Design Studio…' }: { label?: string }) {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F7F6FB] text-[#17152B] px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <LogoMark size={56} className="shadow-lg shadow-[#7047C6]/25 rounded-2xl" />
          <div className="absolute -inset-1.5 rounded-2xl border-2 border-[#7047C6]/40 border-t-[#7047C6] animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold tracking-tight text-[#17152B]">Hamro Design Studio</p>
          <p className="text-xs text-[#5C5975] mt-1">{label}</p>
        </div>
      </div>
    </div>
  )
}
