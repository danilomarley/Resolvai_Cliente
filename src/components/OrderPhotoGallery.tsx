import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { Button, Card, CardContent, CardHeader } from './ui'
import { cn } from '../lib/utils'

export function OrderPhotoGallery({ urls }: { urls: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [zoom, setZoom] = useState(false)
  const open = index !== null

  useEffect(() => {
    const element = dialog.current
    if (!open || !element) return
    element.showModal()
    return () => element.close()
  }, [open])

  function show(next: number) {
    setZoom(false)
    setIndex((next + urls.length) % urls.length)
  }

  return (
    <Card aria-label="Fotos do problema">
      <CardHeader className="pb-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Fotos do problema ({urls.length})
        </h2>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {urls.map((url, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ampliar foto ${i + 1}`}
              onClick={() => show(i)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <img
                src={url}
                alt={`Foto ${i + 1} do pedido`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </CardContent>

      {index !== null && (
        <dialog
          ref={dialog}
          aria-label={`Foto ${index + 1} de ${urls.length}`}
          onCancel={() => setIndex(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIndex(null)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') show(index - 1)
            if (event.key === 'ArrowRight') show(index + 1)
          }}
          className="fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,920px)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-navy-950/80 backdrop:backdrop-blur-xs"
        >
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <span className="text-xs font-semibold text-slate-500">
                Foto {index + 1} de {urls.length}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {urls.length > 1 && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => show(index - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Anterior
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-pressed={zoom}
                  onClick={() => setZoom(!zoom)}
                >
                  {zoom ? (
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  )}
                  {zoom ? 'Reduzir' : 'Dar zoom'}
                </Button>
                {urls.length > 1 && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => show(index + 1)}
                  >
                    Próxima
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Fechar foto"
                  onClick={() => setIndex(null)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            <div
              className={cn(
                'max-h-[75dvh] overflow-auto bg-slate-100 p-3',
                zoom ? 'block' : 'grid place-items-center',
              )}
            >
              <img
                src={urls[index]}
                alt={`Foto ${index + 1} do pedido`}
                className={cn(
                  'block rounded-lg',
                  zoom ? 'w-[175%] max-w-none' : 'max-h-[70dvh] max-w-full object-contain',
                )}
              />
            </div>
          </div>
        </dialog>
      )}
    </Card>
  )
}
