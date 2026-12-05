import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { OrderForm } from '../../components/OrderForm'
import { Alert, Button, Card, CardContent, Skeleton } from '../../components/ui'
import { updateOrder, uploadOrderPhoto } from '../../services/dashboardApi'
import { canEditOrder, orderToForm } from '../../services/orders'
import type { NewOrder, Order } from '../../types/orders'
import type { ApiError } from '../../services/api'

/**
 * Editar pedido (/pedidos/:id/editar), #88.
 */
export function EditOrderPage({
  orderId,
  order,
  loading,
  error,
  token,
  onSaved,
  onRetry,
}: {
  orderId: string
  order?: Order
  loading: boolean
  error?: ApiError
  token: string
  onSaved: () => void
  onRetry: () => void
}) {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [dirty, setDirty] = useState(false)
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), [])

  const back = (
    <Button asChild variant="secondary" size="sm">
      <Link to={`/pedidos/${orderId}`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar para o pedido
      </Link>
    </Button>
  )

  useEffect(() => {
    if (!dirty || submitting) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, submitting])

  async function save(changes: NewOrder, photos: File[], savedPhotos: string[]) {
    setSubmitting(true)
    setSubmitError('')
    try {
      const uploaded: string[] = []
      for (const photo of photos) uploaded.push(await uploadOrderPhoto(token, photo))
      await updateOrder(token, orderId, changes, [...savedPhotos, ...uploaded])
      setDirty(false)
      onSaved()
    } catch (failure) {
      setSubmitError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível salvar o pedido. Tente novamente.',
      )
      setSubmitting(false)
    }
  }

  function cancel() {
    if (
      !dirty ||
      window.confirm('Descartar as alterações? O que você mudou neste pedido ainda não foi salvo.')
    ) {
      navigate(`/pedidos/${orderId}`)
    }
  }

  if (loading) {
    return (
      <div role="status" className="max-w-3xl space-y-4">
        <span className="sr-only">Carregando pedido…</span>
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <Card className="max-w-xl" role="alert">
        <CardContent className="space-y-4 pt-6">
          <h1 className="font-display text-xl font-bold text-slate-900">Editar pedido</h1>
          <Alert variant="danger">
            {!error || error.status === 404
              ? 'Este pedido não está disponível para sua conta.'
              : error.message}
          </Alert>
          <div className="flex flex-wrap items-center gap-2.5">
            {error && error.status !== 404 && (
              <Button type="button" variant="secondary" onClick={onRetry}>
                Tentar novamente
              </Button>
            )}
            <Button asChild variant="secondary">
              <Link to="/pedidos">Voltar para meus pedidos</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!canEditOrder(order)) {
    return (
      <Card className="max-w-xl" role="alert">
        <CardContent className="space-y-4 pt-6">
          <h1 className="font-display text-xl font-bold text-slate-900">Editar pedido</h1>
          <Alert variant="warning">
            Este pedido não pode mais ser alterado: ele já foi cancelado, concluído, está em
            andamento ou já recebeu propostas.
          </Alert>
          <div>{back}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <div>{back}</div>
      <OrderForm
        key={order.id}
        initial={orderToForm(order)}
        savedPhotos={order.photoUrls ?? []}
        submitting={submitting}
        submitError={submitError}
        onCancel={cancel}
        onCreate={save}
        onDirtyChange={onDirtyChange}
      />
    </div>
  )
}
