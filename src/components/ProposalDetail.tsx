import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Star } from 'lucide-react'
import { AcceptProposalModal } from './AcceptProposalModal'
import { Alert, Badge, Button, Card, CardContent, CardHeader, Skeleton } from './ui'
import { useModalRoute } from '../services/modalRoute'
import { orderDate, orderMoney } from '../services/orders'
import { acceptBlock, ratingLabel } from '../services/proposalsApi'
import { useProposalDetail } from '../services/useProposalDetail'
import type { Order } from '../types/orders'

const statusLabels = {
  Sent: 'Recebida',
  Viewed: 'Visualizada',
  Chosen: 'Escolhida',
  NotChosen: 'Não escolhida',
}

/** Detalhe de uma proposta e aceite (#89, tela C6). */
export function ProposalDetail({
  order,
  proposalId,
  token,
  onAccepted,
}: {
  order: Order
  proposalId: string
  token?: string | null
  onAccepted?: () => void
}) {
  const modal = useModalRoute(['aceitar-proposta'] as const)
  const { data: proposal, error, loading, retry } = useProposalDetail(order.id, proposalId, token)

  const back = (
    <Button asChild variant="secondary" size="sm">
      <Link to={`/pedidos/${order.id}/propostas`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar às propostas
      </Link>
    </Button>
  )

  if (!token) {
    return (
      <Card role="alert">
        <CardContent className="space-y-4 pt-6">
          <Alert variant="warning">Entre na sua conta para consultar a proposta.</Alert>
          <div>{back}</div>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6" role="status">
          <span className="sr-only">Carregando proposta…</span>
          <Skeleton className="h-7 w-64" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-16 w-full" />
            ))}
          </div>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!proposal) {
    return (
      <Card role="alert">
        <CardContent className="space-y-4 pt-6">
          <Alert variant="danger">
            {error?.status === 404
              ? 'Esta proposta não está disponível para o seu pedido.'
              : error?.message ?? 'Não foi possível carregar a proposta.'}
          </Alert>
          <div className="flex flex-wrap items-center gap-2.5">
            {error?.status !== 404 && (
              <Button type="button" variant="secondary" onClick={retry}>
                Tentar novamente
              </Button>
            )}
            {back}
          </div>
        </CardContent>
      </Card>
    )
  }

  const blocked = acceptBlock(order, proposal)

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1.5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Proposta de {proposal.providerName}
          </h2>
          <Badge variant={proposal.status === 'Chosen' ? 'success' : 'brand'} dot>
            {statusLabels[proposal.status]}
          </Badge>
        </div>
        {back}
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {proposal.status === 'Chosen' && (
          <Alert variant="success" role="status">
            <h3 className="font-display text-sm font-bold">Proposta aceita</h3>
            <p>
              Você escolheu {proposal.providerName} para este pedido. As demais propostas foram
              encerradas. O serviço começa depois do contrato e do pagamento.
            </p>
            <div className="pt-2">
              <Button asChild size="sm">
                <Link to={`/pedidos/${order.id}/contrato`}>
                  Ver e assinar contrato
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Alert>
        )}

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Valor</dt>
            <dd className="mt-1 font-display text-xl font-bold text-brand-700 tabular-nums">
              {orderMoney(proposal.value)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Prazo</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {proposal.deadline ?? 'Não informado'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Garantia</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {proposal.warranty ?? 'Não informada'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Enviada em</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {orderDate(proposal.createdAt)}
            </dd>
          </div>
        </dl>

        <section className="space-y-2 border-t border-slate-100 pt-5">
          <h3 className="font-display text-base font-semibold text-slate-900">Descrição</h3>
          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
            {proposal.description ?? 'O prestador não incluiu uma descrição.'}
          </p>
        </section>

        <section className="space-y-3 border-t border-slate-100 pt-5">
          <h3 className="font-display text-base font-semibold text-slate-900">Sobre o prestador</h3>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs text-slate-500">Nome</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                {proposal.providerName}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs text-slate-500">Avaliação</dt>
              <dd className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-slate-900">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                {ratingLabel(proposal.providerRating)}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs text-slate-500">Serviços concluídos</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                {proposal.providerProfile.completedServices}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs text-slate-500">Na plataforma desde</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                {orderDate(proposal.providerProfile.memberSince)}
              </dd>
            </div>
          </dl>
        </section>

        {proposal.status !== 'Chosen' && (
          <div className="space-y-2.5 border-t border-slate-100 pt-5">
            <Button
              type="button"
              size="lg"
              disabled={!!blocked}
              aria-describedby={blocked ? 'accept-blocked' : undefined}
              onClick={() => modal.open('aceitar-proposta')}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Aceitar proposta
            </Button>
            {blocked && (
              <p id="accept-blocked" role="status" className="text-xs text-slate-500">
                {blocked}
              </p>
            )}
          </div>
        )}

        {modal.current === 'aceitar-proposta' && !blocked && (
          <AcceptProposalModal
            order={order}
            proposal={proposal}
            token={token}
            onClose={modal.close}
            onAccepted={() => {
              retry()
              if (onAccepted) onAccepted()
              else modal.close()
            }}
          />
        )}
      </CardContent>
    </Card>
  )
}
