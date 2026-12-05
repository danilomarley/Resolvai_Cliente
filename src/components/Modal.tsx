import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../lib/utils'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

const sizeWidths: Record<ModalSize, string> = {
  sm: 'w-[min(440px,calc(100%-24px))]',
  md: 'w-[min(560px,calc(100%-24px))]',
  lg: 'w-[min(760px,calc(100%-24px))]',
  xl: 'w-[min(1120px,calc(100%-24px))]',
}

type ModalProps = {
  title: string
  children: ReactNode
  onClose: () => void
  size?: ModalSize
  description?: string
  footer?: ReactNode
  dismissible?: boolean
  scrollKey?: unknown
}

export function Modal({
  title,
  children,
  onClose,
  size = 'md',
  description,
  footer,
  dismissible = true,
  scrollKey,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const pressedOnBackdrop = useRef(false)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    const previousFocus = document.activeElement as HTMLElement | null
    dialog?.showModal()
    dialog
      ?.querySelector<HTMLElement>(
        '.modal-body :is(input, textarea, select):not([disabled]):not([type=hidden])',
      )
      ?.focus({ preventScroll: true })
    return () => {
      dialog?.close()
      previousFocus?.focus()
    }
  }, [])

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [scrollKey])

  function requestClose() {
    if (dismissible) onClose()
  }

  return (
    <dialog
      ref={ref}
      className={cn(
        `modal modal-${size}`,
        'fixed inset-0 m-auto max-h-[calc(100dvh-32px)] overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-0 text-slate-900 shadow-[var(--shadow-modal)] open:flex open:flex-col backdrop:bg-navy-950/60 backdrop:backdrop-blur-[2px]',
        sizeWidths[size],
      )}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onMouseDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) requestClose()
        pressedOnBackdrop.current = false
      }}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg font-semibold leading-snug text-slate-900">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-40"
            onClick={requestClose}
            disabled={!dismissible}
            aria-label="Fechar janela"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="modal-body scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5" ref={bodyRef}>
          {children}
        </div>
        {footer && (
          <div className="modal-footer flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  )
}
