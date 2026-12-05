import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

// Prévia local das fotos escolhidas, antes do envio à API.
export function PhotoPreview({
  photos,
  onRemove,
}: {
  photos: File[]
  onRemove?: (index: number) => void
}) {
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    const next = photos.map((photo) => URL.createObjectURL(photo))
    setUrls(next)
    return () => next.forEach((url) => URL.revokeObjectURL(url))
  }, [photos])

  if (!photos.length) return null
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photos.map((photo, index) => (
        <figure
          key={`${photo.name}-${index}`}
          className="relative overflow-hidden rounded-lg border border-slate-200 bg-white"
        >
          {urls[index] && (
            <img
              src={urls[index]}
              alt={`Foto anexada: ${photo.name}`}
              className="aspect-[4/3] w-full object-cover"
            />
          )}
          <figcaption className="truncate px-2 py-1.5 text-[11px] text-slate-500">
            {photo.name}
          </figcaption>
          {onRemove && (
            <button
              type="button"
              aria-label={`Remover foto ${photo.name}`}
              className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm hover:bg-red-50 hover:text-red-600"
              onClick={() => onRemove(index)}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </figure>
      ))}
    </div>
  )
}
