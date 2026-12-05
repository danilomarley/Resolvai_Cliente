import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Award, Scale, Star } from 'lucide-react'
import type { Order } from '../types/orders'
import { orderMoney } from '../services/orders'
import {
  bestIds,
  maxCompared,
  minCompared,
  proposalSorts,
  ratingLabel,
  type ProposalDto,
  type ProposalSort,
} from '../services/proposalsApi'
import { useOrderProposals } from '../services/useOrderProposals'
import { ProposalDetail } from './ProposalDetail'
import { Alert, Badge, Button, Card, CardContent, CardHeader, NativeSelect, Skeleton } from './ui'
import { cn } from '../lib/utils'

const statusLabels = {
  Sent: 'Recebida',
  Viewed: 'Visualizada',
  Chosen: 'Escolhida',
  NotChosen: 'Não escolhida',
}
const orderNumber = (order: Order) => order.id.slice(0, 8).toUpperCase()

type Props = { order: Order; token?: string | null; proposalId?: string; onAccepted?: () => void }
type Best = { price: Set<string>; deadline: Set<string> }

function Badges({ proposal, best }: { proposal: ProposalDto; best?: Best }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant={proposal.status === 'Chosen' ? 'success' : 'brand'} dot>
        {statusLabels[proposal.status]}
      </Badge>
      {best?.price.has(proposal.id) && <Badge variant="success">Menor preço</Badge>}
      {best?.deadline.has(proposal.id) && <Badge variant="success">Menor prazo</Badge>}
    </div>
  )
}

function Comparison({
  order,
  proposals,
  onClose,
}: {
  order: Order
  proposals: ProposalDto[]
  onClose: () => void
}) {
  const best = bestIds(proposals)
  const rows: {
    label: string
    cell: (proposal: ProposalDto) => string
    best?: Set<string>
    tag?: string
  }[] = [
    {
      label: 'Preço',
      cell: (proposal) => orderMoney(proposal.value),
      best: best.price,
      tag: 'Menor preço',
    },
    {
      label: 'Prazo',
      cell: (proposal) => proposal.deadline ?? 'Não informado',
      best: best.deadline,
      tag: 'Menor prazo',
    },
    { label: 'Garantia', cell: (proposal) => proposal.warranty ?? 'Não informada' },
    { label: 'Avaliação', cell: (proposal) => ratingLabel(proposal.providerRating) },
    { label: 'Descrição', cell: (proposal) => proposal.description ?? 'Sem descrição' },
  ]

  return (
    <Card aria-label="Comparação de propostas">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Comparando {proposals.length} propostas
          </h2>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar à lista
        </Button>
      </CardHeader>

      <CardContent className="pt-5">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[560px] table-fixed border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="w-28 px-4 py-3.5">
                  <span className="sr-only">Critério</span>
                </th>
                {proposals.map((proposal) => (
                  <th scope="col" key={proposal.id} className="px-4 py-3.5 align-top">
                    <div className="space-y-2.5">
                      <span className="block font-display text-base font-bold text-slate-900">
                        {proposal.providerName}
                      </span>
                      <Button asChild variant="secondary" size="sm" className="w-full">
                        <Link
                          to={`/pedidos/${order.id}/propostas/${proposal.id}`}
                          aria-label={`Ver detalhe da proposta de ${proposal.providerName}`}
                        >
                          Ver detalhe
                        </Link>
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="bg-slate-50/50 px-4 py-3.5 align-top text-xs font-semibold text-slate-500"
                  >
                    {row.label}
                  </th>
                  {proposals.map((proposal) => {
                    const isBest = row.best?.has(proposal.id)
                    return (
                      <td
                        key={proposal.id}
                        className={cn(
                          'px-4 py-3.5 align-top text-slate-700 break-words',
                          isBest && 'bg-emerald-50/60 font-semibold text-emerald-900',
                        )}
                      >
                        <div>{row.cell(proposal)}</div>
                        {isBest && row.tag && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <Award className="h-3 w-3" aria-hidden="true" />
                            {row.tag}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

/** Propostas recebidas do pedido (#86) e comparação lado a lado (#87). */
export function ProposalsPanel({ order, token, proposalId, onAccepted }: Props) {
  const [sort, setSort] = useState<ProposalSort>('rating')
  const [selected, setSelected] = useState<string[]>([])
  const [comparing, setComparing] = useState(false)
  const { data, error, loading, retry } = useOrderProposals(
    proposalId ? undefined : order.id,
    token,
    sort,
  )

  if (proposalId) {
    return (
      <ProposalDetail
        key={proposalId}
        order={order}
        proposalId={proposalId}
        token={token}
        onAccepted={onAccepted}
      />
    )
  }

  if (!token) {
    return (
      <Card role="alert">
        <CardContent className="pt-6">
          <Alert variant="warning">Entre na sua conta para consultar as propostas.</Alert>
        </CardContent>
      </Card>
    )
  }

  if (!data && loading) {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6" role="status">
          <span className="sr-only">Carregando propostas…</span>
          <Skeleton className="h-6 w-52" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card role="alert">
        <CardContent className="space-y-4 pt-6">
          <Alert variant="danger">
            {error?.status === 404
              ? 'Este pedido não está disponível para sua conta.'
              : error?.message ?? 'Não foi possível carregar as propostas.'}
          </Alert>
          <Button type="button" variant="secondary" onClick={retry}>
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    )
  }

  const chosen = data.filter((proposal) => selected.includes(proposal.id))
  if (comparing && chosen.length >= minCompared) {
    return <Comparison order={order} proposals={chosen} onClose={() => setComparing(false)} />
  }

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < maxCompared
          ? [...current, id]
          : current,
    )

  return (
    <Card>
      <CardHeader className="border-b border-slate-100 pb-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Propostas do pedido #{orderNumber(order)}
        </h2>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        {data.length === 0 ? (
          <div className="py-8 text-center" role="status">
            <p className="text-sm text-slate-500">
              Nenhuma proposta recebida ainda. Assim que um profissional enviar, ela aparece aqui.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <span className="shrink-0">Ordenar por</span>
                <div className="w-48">
                  <NativeSelect
                    value={sort}
                    onChange={(event) => setSort(event.target.value as ProposalSort)}
                  >
                    {proposalSorts.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </label>

              {data.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  disabled={chosen.length < minCompared}
                  onClick={() => setComparing(true)}
                >
                  <Scale className="h-4 w-4" aria-hidden="true" />
                  Comparar selecionadas ({chosen.length}/{maxCompared})
                </Button>
              )}
            </div>

            {data.length > 1 && (
              <p className="text-xs text-slate-500">
                Selecione de {minCompared} a {maxCompared} propostas para compará-las lado a lado.
              </p>
            )}

            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.map((proposal) => {
                const checked = selected.includes(proposal.id)
                return (
                  <li
                    key={proposal.id}
                    className={cn(
                      'flex flex-col justify-between gap-4 rounded-xl border p-5 transition-all',
                      checked
                        ? 'border-brand-500 bg-brand-50/30 ring-2 ring-brand-500/15'
                        : 'border-slate-200/90 bg-white hover:border-brand-200 hover:shadow-xs',
                    )}
                  >
                    <div className="space-y-4">
                      <header className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {proposal.providerName}
                        </h3>
                        <Badges proposal={proposal} />
                      </header>

                      <dl className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-lg bg-brand-50/60 px-3 py-2">
                          <dt className="text-[11px] font-medium text-slate-500">Valor</dt>
                          <dd className="mt-0.5 font-display text-lg font-bold text-brand-700 tabular-nums">
                            {orderMoney(proposal.value)}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-3 py-2">
                          <dt className="text-[11px] font-medium text-slate-500">Avaliação</dt>
                          <dd className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-slate-800">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                            {ratingLabel(proposal.providerRating)}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-3 py-2">
                          <dt className="text-[11px] font-medium text-slate-500">Prazo</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-800">
                            {proposal.deadline ?? 'Não informado'}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-3 py-2">
                          <dt className="text-[11px] font-medium text-slate-500">Garantia</dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-800">
                            {proposal.warranty ?? 'Não informada'}
                          </dd>
                        </div>
                      </dl>

                      {proposal.description && (
                        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
                          {proposal.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                      <Button asChild variant="secondary" size="sm">
                        <Link
                          to={`/pedidos/${order.id}/propostas/${proposal.id}`}
                          aria-label={`Ver detalhe da proposta de ${proposal.providerName}`}
                        >
                          Ver detalhe
                        </Link>
                      </Button>

                      {data.length > 1 && (
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!checked && selected.length >= maxCompared}
                            onChange={() => toggle(proposal.id)}
                            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          Comparar
                        </label>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}
