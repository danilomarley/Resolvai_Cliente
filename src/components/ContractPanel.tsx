import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, FileSignature } from 'lucide-react'
import { Alert, Badge, Button, Card, CardContent, CardHeader, Skeleton } from './ui'
import { cn } from '../lib/utils'
import { orderMoney } from '../services/orders'
import { signContract, type Contract } from '../services/contractApi'
import { useOrderContract } from '../services/useOrderContract'
import type { Order } from '../types/orders'

const orderNumber = (order: Order) => order.id.slice(0, 8).toUpperCase()
const signedAt = (value: string) =>
  new Date(value).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  })

function Signature({
  label,
  name,
  at,
  waiting,
}: {
  label: string
  name: string
  at?: string
  waiting: string
}) {
  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-xl border p-3.5 transition-colors',
        at
          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
          : 'border-slate-200 bg-slate-50/70 text-slate-600',
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
          at ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700',
        )}
      >
        {at ? (
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Clock className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-[11px] font-semibold tracking-wide uppercase opacity-75">
          {label}
        </span>
        <strong className="block truncate text-sm font-semibold text-slate-900">{name}</strong>
        <span className="block text-xs">{at ? `Assinou em ${signedAt(at)}` : waiting}</span>
      </div>
    </li>
  )
}

/** O contrato na tela: texto, assinaturas das duas partes e ação de assinar. */
export function ContractView({
  order,
  contract,
  signing,
  signError,
  onSign,
  onPay,
}: {
  order: Order
  contract: Contract
  signing?: boolean
  signError?: string
  onSign: () => void
  onPay?: string
}) {
  const signed = contract.status === 'Signed'

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Contrato do pedido #{orderNumber(order)}
          </h2>
          <p className="text-sm text-slate-600">
            Valor combinado:{' '}
            <strong className="font-semibold text-brand-700 tabular-nums">
              {orderMoney(contract.value)}
            </strong>
          </p>
        </div>
        <Badge variant={signed ? 'success' : 'brand'} dot>
          {signed ? 'Assinado pelas duas partes' : 'Aguardando assinaturas'}
        </Badge>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-6 pt-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <pre
            className="scrollbar-thin max-h-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-5 font-sans text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words focus-visible:outline-2 focus-visible:outline-brand-600"
            tabIndex={0}
            aria-label="Texto do contrato"
          >
            {contract.text}
          </pre>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-slate-900">Assinaturas</h3>
          <ul className="space-y-3">
            <Signature
              label="Contratante (você)"
              name={contract.customerName}
              at={contract.customerSignedAt}
              waiting="Aguardando a sua assinatura"
            />
            <Signature
              label="Prestador"
              name={contract.providerName}
              at={contract.providerSignedAt}
              waiting="Aguardando assinatura do prestador"
            />
          </ul>

          {!contract.customerSignedAt && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4">
              <Button type="button" size="lg" className="w-full" disabled={signing} onClick={onSign}>
                <FileSignature className="h-4 w-4" aria-hidden="true" />
                {signing ? 'Assinando…' : 'Assinar contrato'}
              </Button>
              <p className="text-xs leading-relaxed text-slate-500">
                Ao assinar, você concorda com os termos acima. A data e o IP da assinatura ficam
                registrados.
              </p>
            </div>
          )}

          {signError && (
            <Alert variant="danger" role="alert">
              {signError}
            </Alert>
          )}

          {contract.customerSignedAt && !signed && (
            <Alert variant="info" role="status">
              Você já assinou. Falta o prestador assinar; esta tela se atualiza sozinha.
            </Alert>
          )}

          {signed && (
            <Alert variant="success" role="status">
              <h3 className="font-display text-sm font-bold">Contrato assinado</h3>
              <p>
                As duas partes assinaram. O próximo passo é o pagamento; o serviço começa depois que
                ele for confirmado.
              </p>
              {onPay && (
                <div className="pt-2">
                  <Button asChild size="sm">
                    <Link to={onPay}>
                      Ir para pagamento
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              )}
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/** Contrato do pedido (#95, tela C9). */
export function ContractPanel({
  order,
  token,
  onSigned,
  onBothSigned,
  onPay,
}: {
  order: Order
  token?: string | null
  onSigned?: () => void
  onBothSigned?: () => void
  onPay?: string
}) {
  const { data: contract, error, loading, retry, replace } = useOrderContract(order.id, token)
  const [signing, setSigning] = useState(false)
  const [signError, setSignError] = useState('')
  const previous = useRef<Contract['status']>()

  useEffect(() => {
    if (previous.current === 'Pending' && contract?.status === 'Signed') onBothSigned?.()
    previous.current = contract?.status
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.status])

  if (!token) {
    return (
      <Card role="alert">
        <CardContent className="pt-6">
          <Alert variant="warning">Entre na sua conta para consultar o contrato.</Alert>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6" role="status">
          <span className="sr-only">Carregando contrato…</span>
          <Skeleton className="h-7 w-60" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  if (!contract) {
    return (
      <Card role={error?.status === 404 ? 'status' : 'alert'}>
        <CardContent className="space-y-4 pt-6">
          {error?.status === 404 ? (
            <>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Contrato ainda não disponível
              </h2>
              <p className="text-sm text-slate-500">
                O contrato é gerado quando você aceita uma proposta deste pedido.
              </p>
              <Button asChild variant="secondary">
                <Link to={`/pedidos/${order.id}/propostas`}>Ver propostas</Link>
              </Button>
            </>
          ) : (
            <>
              <Alert variant="danger">
                {error?.message ?? 'Não foi possível carregar o contrato.'}
              </Alert>
              <Button type="button" variant="secondary" onClick={retry}>
                Tentar novamente
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  async function sign(current: Contract) {
    if (signing || !token) return
    setSigning(true)
    setSignError('')
    try {
      replace(await signContract(order.id, current.textHash, token))
      onSigned?.()
    } catch (failure) {
      setSignError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível assinar o contrato. Tente novamente.',
      )
    } finally {
      setSigning(false)
    }
  }

  return (
    <ContractView
      order={order}
      contract={contract}
      signing={signing}
      signError={signError}
      onSign={() => sign(contract)}
      onPay={onPay}
    />
  )
}
