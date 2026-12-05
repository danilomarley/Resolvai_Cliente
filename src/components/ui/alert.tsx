import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/utils'

const alertVariants = cva(
  'flex items-start gap-3 rounded-xl border p-3.5 text-sm leading-relaxed',
  {
    variants: {
      variant: {
        info: 'border-brand-200/80 bg-brand-50/70 text-brand-800',
        success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
        warning: 'border-amber-200 bg-amber-50 text-amber-900',
        danger: 'border-red-200 bg-red-50 text-red-800',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
)

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
}

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  hideIcon?: boolean
}

export function Alert({ className, variant = 'info', hideIcon = false, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info']
  return (
    <div className={cn(alertVariants({ variant }), className)} {...props}>
      {!hideIcon && <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1 space-y-1">{children}</div>
    </div>
  )
}
