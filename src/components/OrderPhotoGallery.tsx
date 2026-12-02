import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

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
    <section className="panel order-summary" aria-label="Fotos do problema">
      <h2>Fotos do problema ({urls.length})</h2>
      <div className="order-photo-grid">
        {urls.map((url, i) => <button key={i} type="button" aria-label={`Ampliar foto ${i + 1}`} onClick={() => show(i)}>
          <img src={url} alt={`Foto ${i + 1} do pedido`} loading="lazy" />
        </button>)}
      </div>
      {index !== null && <dialog className="order-photo-dialog" ref={dialog} aria-label={`Foto ${index + 1} de ${urls.length}`}
        onCancel={() => setIndex(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setIndex(null) }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') show(index - 1)
          if (event.key === 'ArrowRight') show(index + 1)
        }}>
        <div className="order-photo-viewer">
          <div className="order-photo-controls">
            {urls.length > 1 && <button className="button button-secondary" type="button" onClick={() => show(index - 1)}>Anterior</button>}
            <button className="button button-secondary" type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? 'Reduzir' : 'Dar zoom'}</button>
            {urls.length > 1 && <button className="button button-secondary" type="button" onClick={() => show(index + 1)}>Próxima</button>}
            <button className="icon-button" type="button" aria-label="Fechar foto" onClick={() => setIndex(null)}><Icon name="close" /></button>
          </div>
          <div className={`order-photo-image${zoom ? ' is-zoomed' : ''}`}>
            <img src={urls[index]} alt={`Foto ${index + 1} do pedido`} />
          </div>
        </div>
      </dialog>}
    </section>
  )
}
