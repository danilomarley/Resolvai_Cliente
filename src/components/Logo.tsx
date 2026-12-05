import { cn } from '../lib/utils'

/** Símbolo da ResolvAI: um "R" limpo em quadrado arredondado laranja com perna em forma de visto. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={cn('logo-mark block shrink-0', className)}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="13" fill="var(--color-secondary)" />
      <path
        d="M17 35V13.5h8.5a7.25 7.25 0 0 1 0 14.5H17"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 28.5 31.5 35"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Logo completo (símbolo + nome em Rajdhani 700). A cor do "Resolv" herda do contexto. */
export function Logo({
  markOnly = false,
  size = 36,
  className,
}: {
  markOnly?: boolean
  size?: number
  className?: string
}) {
  if (markOnly) return <LogoMark size={size} className={className} />
  return (
    <span
      className={cn('logo inline-flex items-center gap-2.5 leading-none select-none', className)}
      role="img"
      aria-label="ResolvAI"
    >
      <LogoMark size={size} />
      <span
        className="font-brand text-[1.65rem] font-bold tracking-[0.01em] text-current"
        aria-hidden="true"
      >
        Resolv<span className="logo-ai text-accent-500">AI</span>
      </span>
    </span>
  )
}
