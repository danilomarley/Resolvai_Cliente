import { useState } from 'react'
import { Modal } from './Modal'
import { Alert, Button, Textarea } from './ui'
import { cancelOrder } from '../services/dashboardApi'
import type { Order } from '../types/orders'

export const maxCancelReason = 500

/** Modal de confirmação do cancelamento (#88), com o motivo opcional. */
export function CancelOrderModal({
  order,
  token,
  onClose,
  onCancelled,
}: {
  order: Order
  token: string
  onClose: () => void
  onCancelled: () => void
}) {
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      await cancelOrder(token, order.id, reason)
      onCancelled()
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível cancelar o pedido. Tente novamente.',
      )
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title="Cancelar pedido"
      size="sm"
      dismissible={!submitting}
      onClose={onClose}
      description={`O pedido "${order.title}" deixa de receber propostas e as propostas já enviadas são encerradas. Esta ação não pode ser desfeita.`}
      footer={
        <>
          <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>
            Manter pedido
          </Button>
          <Button type="button" variant="danger" disabled={submitting} onClick={confirm}>
            {submitting ? 'Cancelando…' : 'Cancelar pedido'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>
            Motivo do cancelamento{' '}
            <span className="font-normal text-slate-400">Opcional</span>
          </span>
          <Textarea
            rows={3}
            maxLength={maxCancelReason}
            value={reason}
            disabled={submitting}
            placeholder="Se quiser, conte por que está cancelando…"
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}
      </div>
    </Modal>
  )
}
