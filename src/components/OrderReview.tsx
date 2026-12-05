import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import { Alert, Button, Card, CardContent, CardHeader, Skeleton, Textarea } from './ui'
import { cn } from '../lib/utils'
import { ApiError } from '../services/api'
import { getReview, submitReview, validRating, type Review } from '../services/reviews'
import type { Order } from '../types/orders'

export function ReviewForm({
  sending,
  error,
  onSubmit,
}: {
  sending: boolean
  error: string
  onSubmit: (rating: number, comment: string) => void
}) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const preview = hovered || rating

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!sending && validRating(rating)) onSubmit(rating, comment)
      }}
      className="space-y-5"
    >
      <fieldset disabled={sending} className="space-y-4">
        <legend className="font-display text-base font-semibold text-slate-900">
          Como foi o serviço?
        </legend>
        <p className="text-sm text-slate-500">
          Escolha de 1 a 5 estrelas. Sua avaliação será pública.
        </p>

        <div
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= preview
            return (
              <label
                key={value}
                onMouseEnter={() => setHovered(value)}
                className="relative inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-brand-500"
              >
                <input
                  type="radio"
                  name="rating"
                  required
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? 'estrela' : 'estrelas'}`}
                  className="sr-only"
                />
                <Star
                  className={cn(
                    'h-7 w-7 transition-colors',
                    active ? 'fill-amber-400 text-amber-500' : 'text-slate-300',
                  )}
                  aria-hidden="true"
                />
              </label>
            )
          })}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="review-comment" className="block text-sm font-medium text-slate-700">
            Comentário (opcional)
          </label>
          <Textarea
            id="review-comment"
            rows={5}
            maxLength={2000}
            value={comment}
            placeholder="Conte como foi o atendimento, pontualidade e qualidade do serviço…"
            onChange={(event) => setComment(event.target.value)}
            aria-describedby="review-privacy"
          />
          <p id="review-privacy" className="text-xs text-slate-500">
            Até 2000 caracteres. Evite telefone, endereço e outros dados pessoais.
          </p>
        </div>

        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}

        <Button type="submit" size="lg" disabled={sending || !validRating(rating)}>
          {sending ? 'Enviando avaliação…' : 'Enviar avaliação'}
        </Button>
      </fieldset>
    </form>
  )
}

/** Conteúdo da página de avaliação. */
export function OrderReview({
  order,
  token,
  onSaved,
}: {
  order: Order
  token: string
  onSaved: () => void
}) {
  const [review, setReview] = useState<Review | null>()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saved, setSaved] = useState(false)
  const sendingRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoadError('')
    setReview(undefined)
    getReview(order.id, token, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setReview(value)
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(e instanceof Error ? e.message : 'Não foi possível consultar a avaliação.')
      })
    return () => controller.abort()
  }, [order.id, token, attempt])

  async function send(rating: number, comment: string) {
    if (sendingRef.current) return
    sendingRef.current = true
    setSending(true)
    setError('')
    try {
      setReview(await submitReview(order.id, token, rating, comment))
      setSaved(true)
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar a avaliação.')
      if (e instanceof ApiError && e.status === 409) setAttempt((value) => value + 1)
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader className="border-b border-slate-100 pb-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Avaliar serviço</h1>
        <p className="text-sm text-slate-500">{order.title}</p>
      </CardHeader>

      <CardContent className="space-y-5 pt-6">
        {loadError ? (
          <div className="space-y-3" role="alert">
            <Alert variant="danger">{loadError}</Alert>
            <Button type="button" variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
              Tentar novamente
            </Button>
          </div>
        ) : review === undefined ? (
          <div role="status" className="space-y-3">
            <span className="sr-only">Carregando avaliação…</span>
            <Skeleton className="h-12 w-56" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : review ? (
          <div className="space-y-4">
            <Alert variant="success" role="status">
              {saved ? 'Avaliação enviada com sucesso.' : 'Este pedido já foi avaliado.'}
            </Alert>
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p
                className="text-2xl tracking-wider text-amber-500"
                aria-label={`Nota: ${review.rating} de 5 estrelas`}
              >
                {'★'.repeat(review.rating)}
                {'☆'.repeat(5 - review.rating)}
              </p>
              {review.comment && (
                <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {review.comment}
                </p>
              )}
            </div>
          </div>
        ) : order.status !== 'completed' ? (
          <Alert variant="warning">Somente pedidos concluídos podem ser avaliados.</Alert>
        ) : (
          <ReviewForm sending={sending} error={error} onSubmit={send} />
        )}

        <div className="border-t border-slate-100 pt-4">
          <Button asChild variant="secondary" size="sm">
            <Link to={`/pedidos/${order.id}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar para o pedido
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
