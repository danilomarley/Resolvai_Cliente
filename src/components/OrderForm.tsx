import { useEffect, useState, type FormEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import type { NewOrder } from '../types/orders'
import { maxPhotoBytes, maxPhotos, photoTypes } from '../services/dashboardApi'
import { PhotoPreview } from './PhotoPreview'
import { Alert, Button, Card, CardContent, CardHeader, Input, NativeSelect, Textarea } from './ui'
import { urgencyOptions } from '../services/orderDraft'

const emptyOrder: NewOrder = {
  title: '',
  category: '',
  description: '',
  location: '',
  scope: { details: '', urgency: '', specifications: '' },
}

export function OrderForm({
  onCancel,
  onCreate,
  submitting,
  submitError,
  initial,
  onBackToAssistant,
  onDirtyChange,
  onValuesChange,
  savedPhotos,
  initialPhoto,
}: {
  onCancel: () => void
  onCreate: (order: NewOrder, photos: File[], savedPhotos: string[]) => Promise<void>
  submitting: boolean
  submitError: string
  initial?: NewOrder
  initialPhoto?: File
  onBackToAssistant?: () => void
  onDirtyChange?: (dirty: boolean) => void
  onValuesChange?: (order: NewOrder) => void
  savedPhotos?: string[]
}) {
  const editing = savedPhotos !== undefined
  const [order, setOrder] = useState<NewOrder>(initial ?? emptyOrder)
  const [photos, setPhotos] = useState<File[]>(() => (initialPhoto ? [initialPhoto] : []))
  const [kept, setKept] = useState<string[]>(savedPhotos ?? [])
  const [error, setError] = useState('')
  const photoCount = photos.length + kept.length

  const dirty = editing
    ? photos.length > 0 ||
      kept.length !== (savedPhotos?.length ?? 0) ||
      JSON.stringify(order) !== JSON.stringify(initial)
    : !!initial || photos.length > 0 || JSON.stringify(order) !== JSON.stringify(emptyOrder)

  useEffect(() => {
    onDirtyChange?.(dirty)
  }, [dirty, onDirtyChange])

  useEffect(() => {
    onValuesChange?.(order)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order])

  function addPhotos(files: File[]) {
    if (!files.length) return
    if (
      files.length + photoCount > maxPhotos ||
      files.some((file) => file.size > maxPhotoBytes || !photoTypes.includes(file.type))
    ) {
      setError(`Selecione até ${maxPhotos} fotos JPG, PNG ou WebP, com no máximo 5 MB cada.`)
      return
    }
    setError('')
    setPhotos((current) => [...current, ...files])
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const clean: NewOrder = {
      title: order.title.trim(),
      category: order.category.trim(),
      description: order.description.trim(),
      location: order.location.trim(),
      scope: {
        details: order.scope.details.trim(),
        urgency: order.scope.urgency,
        specifications: order.scope.specifications.trim(),
      },
    }
    if (
      clean.title.length < 3 ||
      !clean.category ||
      clean.description.length < 10 ||
      clean.location.length < 3 ||
      !clean.scope.details ||
      !clean.scope.urgency ||
      clean.scope.specifications.length < 10
    ) {
      setError(
        'Preencha todos os campos. Use ao menos 3 caracteres no título e local e 10 na descrição e no escopo.',
      )
      return
    }
    setError('')
    await onCreate(clean, photos, kept)
  }

  return (
    <Card className="max-w-3xl" aria-labelledby="order-form-title">
      <CardHeader className="border-b border-slate-100 pb-4">
        <h1 id="order-form-title" className="font-display text-2xl font-bold text-slate-900">
          {editing ? 'Editar pedido' : initial ? 'Revise seu pedido' : 'Criar pedido'}
        </h1>
        <p className="text-sm text-slate-500">
          {editing
            ? 'Altere o que precisar. As propostas já recebidas continuam no pedido.'
            : initial
              ? 'O assistente preencheu os campos com o que você contou. Confira, ajuste o que precisar e publique.'
              : 'Informe os detalhes do serviço para publicar seu pedido.'}
        </p>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={submit} className="space-y-5">
          <fieldset disabled={submitting} className="space-y-4">
            <legend className="mb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Dados do serviço
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                <span>Título</span>
                <Input
                  required
                  minLength={3}
                  maxLength={90}
                  value={order.title}
                  onChange={(event) => setOrder({ ...order, title: event.target.value })}
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                <span>Categoria</span>
                <Input
                  required
                  maxLength={80}
                  value={order.category}
                  onChange={(event) => setOrder({ ...order, category: event.target.value })}
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                <span>Urgência</span>
                <NativeSelect
                  required
                  value={order.scope.urgency}
                  onChange={(event) =>
                    setOrder({
                      ...order,
                      scope: { ...order.scope, urgency: event.target.value },
                    })
                  }
                >
                  <option value="">Selecione</option>
                  {urgencyOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </NativeSelect>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Local do serviço</span>
              <Input
                required
                minLength={3}
                maxLength={200}
                value={order.location}
                onChange={(event) => setOrder({ ...order, location: event.target.value })}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Descrição</span>
              <Textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={order.description}
                onChange={(event) => setOrder({ ...order, description: event.target.value })}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Detalhes do ambiente</span>
              <Textarea
                required
                maxLength={2000}
                rows={3}
                value={order.scope.details}
                onChange={(event) =>
                  setOrder({ ...order, scope: { ...order.scope, details: event.target.value } })
                }
              />
            </label>

            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Escopo solicitado</span>
              <Textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={order.scope.specifications}
                onChange={(event) =>
                  setOrder({
                    ...order,
                    scope: { ...order.scope, specifications: event.target.value },
                  })
                }
              />
            </label>

            <div className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                <span className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Fotos do local
                </span>
                <span className="block text-xs font-normal text-slate-500">
                  Opcional · até {maxPhotos} fotos de 5 MB · JPG, PNG ou WebP
                </span>
                <input
                  type="file"
                  accept={photoTypes.join(',')}
                  multiple
                  disabled={photoCount >= maxPhotos}
                  className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-brand-200 file:bg-brand-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100 disabled:opacity-50"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? [])
                    event.target.value = ''
                    addPhotos(files)
                  }}
                />
              </label>

              {kept.length > 0 && (
                <div
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                  aria-label="Fotos já salvas no pedido"
                >
                  {kept.map((url, index) => (
                    <figure
                      key={url}
                      className="relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <img
                        src={url}
                        alt={`Foto salva do pedido ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remover foto salva ${index + 1}`}
                        className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm hover:bg-red-50 hover:text-red-600"
                        onClick={() => setKept((current) => current.filter((item) => item !== url))}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </figure>
                  ))}
                </div>
              )}

              <PhotoPreview
                photos={photos}
                onRemove={(index) =>
                  setPhotos((current) => current.filter((_, i) => i !== index))
                }
              />
            </div>
          </fieldset>

          {(error || submitError) && (
            <Alert variant="danger" role="alert">
              {error || submitError}
            </Alert>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
            <Button type="button" variant="ghost" disabled={submitting} onClick={onCancel}>
              Cancelar
            </Button>
            {onBackToAssistant && (
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={onBackToAssistant}
              >
                Voltar ao assistente
              </Button>
            )}
            <Button type="submit" disabled={submitting}>
              {editing
                ? submitting
                  ? photos.length
                    ? 'Enviando fotos e salvando…'
                    : 'Salvando…'
                  : 'Salvar alterações'
                : submitting
                  ? photos.length
                    ? 'Enviando fotos e publicando…'
                    : 'Publicando…'
                  : 'Publicar pedido'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
