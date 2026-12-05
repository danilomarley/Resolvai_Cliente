import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, Copy, FlaskConical, QrCode } from 'lucide-react'
import { Alert, Badge, Button, Card, CardContent, CardHeader, Skeleton } from './ui'
import { orderMoney } from '../services/orders'
import { createPayment, remainingLabel, simulatePayment, type Payment } from '../services/paymentApi'
import { usePayment } from '../services/usePayment'
import type { Order } from '../types/orders'

const orderNumber = (order: Order) => order.id.slice(0, 8).toUpperCase()
const paidAt = (value: string) =>
  new Date(value).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  })

const agreedValue = (order: Order) =>
  order.proposalList?.find((proposal) => proposal.status === 'Chosen')?.value ??
  order.chosenProposalValue

function Countdown({ expiresAt, onElapsed }: { expiresAt: string; onElapsed?: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  const elapsed = Date.parse(expiresAt) <= now

  useEffect(() => {
    if (elapsed) {
      onElapsed?.()
      return
    }
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed])

  return (
    <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 tabular-nums">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Expira em <time dateTime={expiresAt}>{remainingLabel(expiresAt, now)}</time>
    </p>
  )
}

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
  }

  return (
    <div className="space-y-2.5">
      <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
        <span>Pix copia e cola</span>
        <textarea
          readOnly
          rows={3}
          value={code}
          onFocus={(event) => event.currentTarget.select()}
          className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 break-all focus:border-brand-600 focus:outline-none"
        />
      </label>
      <Button type="button" variant="secondary" size="sm" onClick={copy}>
        {copied === 'ok' ? (
          <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        Copiar código
      </Button>
      {copied === 'ok' && (
        <p role="status" className="text-xs font-medium text-emerald-700">
          Código copiado. Cole no app do seu banco.
        </p>
      )}
      {copied === 'fail' && (
        <p role="status" className="text-xs text-slate-500">
          Não foi possível copiar sozinho. Selecione o código acima e copie.
        </p>
      )}
    </div>
  )
}

/** O Pix na tela, em cada estado: ainda sem cobrança, pendente, pago, expirado. */
export function PaymentView({
  order,
  payment,
  generating,
  simulating,
  actionError,
  onGenerate,
  onSimulate,
  onElapsed,
}: {
  order: Order
  payment?: Payment
  generating?: boolean
  simulating?: boolean
  actionError?: string
  onGenerate: () => void
  onSimulate: () => void
  onElapsed?: () => void
}) {
  const value = payment?.amount ?? agreedValue(order)
  const canGenerate = order.stage === 'AwaitingPayment'

  const generate = (label: string) => (
    <div>
      <Button type="button" size="lg" disabled={generating} onClick={onGenerate}>
        <QrCode className="h-4 w-4" aria-hidden="true" />
        {generating ? 'Gerando Pix…' : label}
      </Button>
    </div>
  )

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Pagamento do pedido #{orderNumber(order)}
          </h2>
          <p className="text-sm text-slate-600">
            Valor a pagar:{' '}
            <strong className="font-display text-base font-bold text-brand-700 tabular-nums">
              {orderMoney(value)}
            </strong>
          </p>
        </div>

        {payment?.status === 'Pending' && (
          <Badge variant="brand" dot>
            Aguardando pagamento
          </Badge>
        )}
        {payment && (payment.status === 'Expired' || payment.status === 'Cancelled') && (
          <Badge variant="danger" dot>
            {payment.status === 'Expired' ? 'Pix expirado' : 'Pix cancelado'}
          </Badge>
        )}
        {payment?.status === 'Paid' && (
          <Badge variant="success" dot>
            Pago
          </Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-5 pt-6">
        {!payment &&
          (canGenerate ? (
            <div className="space-y-4">
              <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                O pagamento é por Pix. O código vale por 30 minutos e, depois da confirmação, o
                serviço começa.
              </p>
              {generate('Gerar Pix')}
            </div>
          ) : (
            <p role="status" className="text-sm text-slate-500">
              Não há pagamento registrado para este pedido.
            </p>
          ))}

        {payment?.status === 'Pending' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[auto_1fr]">
              {payment.qrCodeBase64 && (
                <div className="mx-auto rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs md:mx-0">
                  <img
                    className="payment-qr block h-auto max-w-full rounded-lg"
                    src={payment.qrCodeBase64}
                    alt="QR Code do Pix"
                    width={220}
                    height={220}
                  />
                </div>
              )}
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Abra o app do seu banco, escolha pagar com Pix e leia o QR Code ou cole o código.
                </p>
                <CopyCode code={payment.brCode} />
                {payment.expiresAt && (
                  <Countdown expiresAt={payment.expiresAt} onElapsed={onElapsed} />
                )}
              </div>
            </div>

            <Alert variant="info" role="status">
              Esta tela confere o pagamento sozinha. Não precisa recarregar a página.
            </Alert>

            {payment.testMode && (
              <div className="space-y-2.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/80 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <FlaskConical className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <strong>Modo de teste</strong>
                </div>
                <p className="text-xs leading-relaxed text-amber-800">
                  Esta cobrança é de teste: nenhum dinheiro é cobrado. Use o botão abaixo para
                  simular o pagamento.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={simulating}
                  onClick={onSimulate}
                >
                  {simulating ? 'Simulando…' : 'Simular pagamento'}
                </Button>
              </div>
            )}
          </div>
        )}

        {payment && (payment.status === 'Expired' || payment.status === 'Cancelled') && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {payment.status === 'Expired'
                ? 'O tempo para pagar este Pix acabou.'
                : 'Esta cobrança foi cancelada.'}{' '}
              Nenhum valor foi cobrado.
            </p>
            {canGenerate ? generate('Gerar novo Pix') : null}
          </div>
        )}

        {payment?.status === 'Paid' && payment.paidAt && (
          <Alert variant="success" role="status">
            <h3 className="font-display text-sm font-bold">Pagamento confirmado</h3>
            <p>
              Recebemos {orderMoney(payment.amount)} em {paidAt(payment.paidAt)}.{' '}
              {order.status === 'completed'
                ? 'O serviço foi concluído.'
                : 'O serviço está em andamento.'}
            </p>
            <div className="pt-2">
              <Button asChild size="sm">
                <Link to={`/pedidos/${order.id}/acompanhar`}>
                  Acompanhar o serviço
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Alert>
        )}

        {actionError && (
          <Alert variant="danger" role="alert">
            {actionError}
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

/** Pagamento do pedido (#97, tela C10). */
export function PaymentPanel({
  order,
  token,
  onPaid,
}: {
  order: Order
  token?: string | null
  onPaid?: () => void
}) {
  const reachable =
    order.stage === 'AwaitingPayment' || order.status === 'progress' || order.status === 'completed'
  const { data: payment, error, loading, retry, refresh, replace } = usePayment(
    reachable ? order.id : undefined,
    token,
  )
  const [generating, setGenerating] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [actionError, setActionError] = useState('')
  const previous = useRef<Payment['status']>()

  useEffect(() => {
    if (previous.current === 'Pending' && payment?.status === 'Paid') onPaid?.()
    previous.current = payment?.status
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment?.status])

  async function run(
    action: typeof createPayment,
    busy: (value: boolean) => void,
    failure: string,
  ) {
    if (!token) return
    busy(true)
    setActionError('')
    try {
      replace(await action(order.id, token))
    } catch (problem) {
      setActionError(problem instanceof Error ? problem.message : failure)
    } finally {
      busy(false)
    }
  }

  if (!token) {
    return (
      <Card role="alert">
        <CardContent className="pt-6">
          <Alert variant="warning">Entre na sua conta para consultar o pagamento.</Alert>
        </CardContent>
      </Card>
    )
  }

  if (!reachable) {
    return (
      <Card role="status">
        <CardContent className="space-y-4 pt-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Pagamento ainda não disponível
          </h2>
          {order.status === 'cancelled' ? (
            <p className="text-sm text-slate-500">
              Este pedido foi cancelado, então não há pagamento.
            </p>
          ) : order.stage === 'AwaitingSignatures' ? (
            <>
              <p className="text-sm text-slate-500">
                O pagamento começa depois que você e o prestador assinarem o contrato.
              </p>
              <Button asChild>
                <Link to={`/pedidos/${order.id}/contrato`}>Ver contrato</Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-500">
                O pagamento começa depois que você aceita uma proposta e as duas partes assinam o
                contrato.
              </p>
              <Button asChild variant="secondary">
                <Link to={`/pedidos/${order.id}/propostas`}>Ver propostas</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6" role="status">
          <span className="sr-only">Carregando pagamento…</span>
          <Skeleton className="h-7 w-60" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  if (error && error.status !== 404) {
    return (
      <Card role="alert">
        <CardContent className="space-y-4 pt-6">
          <Alert variant="danger">{error.message}</Alert>
          <Button type="button" variant="secondary" onClick={retry}>
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <PaymentView
      order={order}
      payment={payment}
      generating={generating}
      simulating={simulating}
      actionError={actionError}
      onGenerate={() =>
        run(createPayment, setGenerating, 'Não foi possível gerar o Pix. Tente novamente.')
      }
      onSimulate={() =>
        run(simulatePayment, setSimulating, 'Não foi possível simular o pagamento. Tente novamente.')
      }
      onElapsed={refresh}
    />
  )
}
