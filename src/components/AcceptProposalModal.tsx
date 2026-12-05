import { useState } from 'react'
import { Modal } from './Modal'
import { Alert, Button } from './ui'
import { orderMoney } from '../services/orders'
import { acceptProposal, type ProposalDto } from '../services/proposalsApi'
import type { Order } from '../types/orders'

/** Confirmação do aceite (#89). */
export function AcceptProposalModal({
  order,
  proposal,
  token,
  onClose,
  onAccepted,
}: {
  order: Order
  proposal: ProposalDto
  token: string
  onClose: () => void
  onAccepted: () => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      await acceptProposal(order.id, proposal.id, token)
      onAccepted()
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível aceitar a proposta. Tente novamente.',
      )
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title="Aceitar proposta"
      size="sm"
      dismissible={!submitting}
      onClose={onClose}
      description={`Você vai contratar ${proposal.providerName} por ${orderMoney(proposal.value)}${proposal.deadline ? `, com prazo de ${proposal.deadline}` : ''}.`}
      footer={
        <>
          <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>
            Voltar
          </Button>
          <Button type="button" disabled={submitting} onClick={confirm}>
            {submitting ? 'Aceitando…' : 'Aceitar proposta'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">
          <li>As demais propostas do pedido serão encerradas.</li>
          <li>O serviço começa depois do contrato e do pagamento.</li>
        </ul>
        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}
      </div>
    </Modal>
  )
}
