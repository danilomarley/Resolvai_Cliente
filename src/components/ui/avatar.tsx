import { cn } from '../../lib/utils'

export function Avatar({
  name,
  size = 'md',
  tone = 'dark',
  className,
}: {
  name: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'dark' | 'light'
  className?: string
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'R'

  const sizeClass =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-11 w-11 text-base' : 'h-9 w-9 text-sm'
  const toneClass =
    tone === 'dark'
      ? 'bg-brand-600/30 text-brand-100 ring-1 ring-white/15'
      : 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80'

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold select-none',
        sizeClass,
        toneClass,
        className,
      )}
    >
      {initials}
    </span>
  )
}
