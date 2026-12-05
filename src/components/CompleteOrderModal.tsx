import { useState } from 'react'
import { Modal } from './Modal'
import { Alert, Button } from './ui'
import { completeOrder } from '../services/dashboardApi'
import type { Order } from '../types/orders'

/** Modal de confirmação da conclusão do serviço (#92). */
export function CompleteOrderModal({
  order,
  token,
  onClose,
  onCompleted,
}: {
  order: Order
  token: string
  onClose: () => void
  onCompleted: () => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      await completeOrder(token, order.id)
      onCompleted()
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível confirmar a conclusão. Tente novamente.',
      )
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title="Confirmar conclusão"
      size="sm"
      dismissible={!submitting}
      onClose={onClose}
      description={`Confirme que o serviço "${order.title}" foi feito. Depois disso você poderá avaliar o prestador. Esta ação não pode ser desfeita.`}
      footer={
        <>
          <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>
            Ainda não
          </Button>
          <Button type="button" disabled={submitting} onClick={confirm}>
            {submitting ? 'Confirmando…' : 'Confirmar conclusão'}
          </Button>
        </>
      }
    >
      {error && (
        <Alert variant="danger" role="alert">
          {error}
        </Alert>
      )}
    </Modal>
  )
}
