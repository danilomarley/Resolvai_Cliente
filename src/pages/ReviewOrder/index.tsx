import { Link } from 'react-router-dom'
import { OrderReview } from '../../components/OrderReview'
import { Alert, Button, Card, CardContent, Skeleton } from '../../components/ui'
import type { ApiError } from '../../services/api'
import type { Order } from '../../types/orders'

/** Avaliar serviço (/pedidos/:id/avaliar). */
export function ReviewOrderPage({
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
  if (loading) {
    return (
      <div role="status" className="max-w-2xl space-y-4">
        <span className="sr-only">Carregando pedido…</span>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <Card className="max-w-xl" role="alert">
        <CardContent className="space-y-4 pt-6">
          <h1 className="font-display text-xl font-bold text-slate-900">Avaliar serviço</h1>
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

  return <OrderReview key={`${token}:${orderId}`} order={order} token={token} onSaved={onSaved} />
}
