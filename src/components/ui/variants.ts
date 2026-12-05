import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-brand-600 text-white shadow-xs hover:bg-brand-700 hover:shadow-sm active:scale-[0.99]',
        accent:
          'bg-accent-500 text-white shadow-xs hover:bg-accent-600 hover:shadow-sm active:scale-[0.99]',
        secondary:
          'border border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900',
        outline:
          'border border-brand-200 bg-brand-50/50 text-brand-700 hover:bg-brand-50 hover:border-brand-300',
        ghost:
          'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        'ghost-danger':
          'bg-transparent text-red-600 hover:bg-red-50 hover:text-red-700',
        danger:
          'bg-red-600 text-white shadow-xs hover:bg-red-700 active:scale-[0.99]',
        link:
          'h-auto px-0 py-0 text-brand-600 underline-offset-4 hover:text-brand-700 hover:underline',
      },
      size: {
        sm: 'h-9 px-3 text-xs rounded-lg',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-5 text-sm',
        icon: 'h-10 w-10 p-0',
        'icon-sm': 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'border-slate-200 bg-slate-100 text-slate-700',
        brand: 'border-brand-200/80 bg-brand-50 text-brand-700',
        accent: 'border-accent-100 bg-accent-50 text-accent-600',
        success: 'border-emerald-200/80 bg-emerald-50 text-emerald-800',
        warning: 'border-amber-200/80 bg-amber-50 text-amber-800',
        danger: 'border-red-200/80 bg-red-50 text-red-700',
        purple: 'border-violet-200/80 bg-violet-50 text-violet-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)
