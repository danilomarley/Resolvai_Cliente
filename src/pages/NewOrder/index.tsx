import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { OrderAssistant } from '../../components/OrderAssistant'
import { OrderForm } from '../../components/OrderForm'
import { Alert, Button } from '../../components/ui'
import { askAssistant, createOrder, uploadOrderPhoto } from '../../services/dashboardApi'
import {
  draftHasContent,
  emptyDraft,
  orderDraftStore,
  type OrderDraft,
} from '../../services/orderDraftStore'
import type { NewOrder } from '../../types/orders'

/**
 * Criar pedido (/pedidos/novo): começa pelo assistente de IA e termina no formulário de revisão.
 */
export function NewOrderPage({
  token,
  customerId,
  onCreated,
}: {
  token: string
  customerId: string
  onCreated: (orderId: string) => void
}) {
  const navigate = useNavigate()
  const [saved] = useState(() => orderDraftStore.read(customerId))
  const [draft, setDraft] = useState<OrderDraft>(() => saved ?? emptyDraft())
  const [restored, setRestored] = useState(() => !!saved && draftHasContent(saved))
  const [confirming, setConfirming] = useState(false)
  const [round, setRound] = useState(0)
  const [analyzedPhoto, setAnalyzedPhoto] = useState<File>()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    orderDraftStore.write(customerId, draft)
  }, [customerId, draft])

  function discard() {
    orderDraftStore.clear(customerId)
    setDraft(emptyDraft())
    setRestored(false)
    setConfirming(false)
    setSubmitError('')
    setAnalyzedPhoto(undefined)
    setRound((value) => value + 1)
  }

  async function publish(order: NewOrder, photos: File[]) {
    setSubmitting(true)
    setSubmitError('')
    try {
      const photoUrls: string[] = []
      for (const photo of photos) photoUrls.push(await uploadOrderPhoto(token, photo))
      const created = await createOrder(token, order, photoUrls)
      orderDraftStore.clear(customerId)
      onCreated(created.id)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Não foi possível publicar o pedido. Tente novamente.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Button asChild variant="secondary" size="sm">
          <Link to="/pedidos">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para meus pedidos
          </Link>
        </Button>
      </div>

      {restored && (
        <Alert variant="info" role="status" className="items-center">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {confirming ? (
              <>
                <p className="font-medium">
                  Descartar o rascunho? A conversa e os campos preenchidos serão apagados.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirming(false)}
                  >
                    Manter rascunho
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={discard}>
                    Descartar
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Recuperamos o rascunho do seu pedido.
                    {draft.step === 'form' ? ' As fotos precisam ser escolhidas de novo.' : ''}
                  </span>
                </p>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setConfirming(true)}
                >
                  Descartar rascunho
                </Button>
              </>
            )}
          </div>
        </Alert>
      )}

      {draft.step === 'assistant' ? (
        <OrderAssistant
          key={`assistant-${round}`}
          initial={draft.assistant}
          onAsk={(messages, photo) => askAssistant(token, messages, undefined, photo)}
          onAnalyzedPhoto={setAnalyzedPhoto}
          onStateChange={(assistant) => setDraft((current) => ({ ...current, assistant }))}
          onManual={() =>
            setDraft((current) => ({
              ...current,
              step: 'form',
              form: undefined,
              fromAssistant: false,
            }))
          }
          onReview={(order) =>
            setDraft((current) => ({
              ...current,
              step: 'form',
              form: order,
              fromAssistant: true,
            }))
          }
        />
      ) : (
        <OrderForm
          key={`form-${draft.fromAssistant ? 'revisao' : 'manual'}-${round}`}
          initial={draft.form}
          initialPhoto={analyzedPhoto}
          submitting={submitting}
          submitError={submitError}
          onCancel={() => navigate('/pedidos')}
          onCreate={publish}
          onValuesChange={(form) => setDraft((current) => ({ ...current, form }))}
          onBackToAssistant={
            draft.fromAssistant
              ? () => setDraft((current) => ({ ...current, step: 'assistant' }))
              : undefined
          }
        />
      )}
    </div>
  )
}
