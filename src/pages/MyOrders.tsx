import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react'
import { OrderPhotoGallery } from '../components/OrderPhotoGallery'
import { ProposalsPanel } from '../components/ProposalsPanel'
import { ContractPanel } from '../components/ContractPanel'
import { PaymentPanel } from '../components/PaymentPanel'
import { Alert, Badge, Button, Card, CardContent, CardHeader, Skeleton } from '../components/ui'
import { cn } from '../lib/utils'
import { modalLink } from '../services/modalRoute'
import type { Order } from '../types/orders'
import { sameFilter, statusFilters, type OrderFilter } from '../services/orderFilters'
import {
  canCancelOrder,
  canEditOrder,
  customerOrder,
  customerOrders,
  hasChosenProposal,
  hasPaymentStep,
  nextStep,
  orderDate,
  orderMoney,
  orderStatusLabel,
} from '../services/orders'

type Props = {
  orders: Order[]
  customerId: string | null
  orderId?: string
  search: string
  loading?: boolean
  error?: string
  requiresLogin?: boolean
  onRetry?: () => void
  view?: 'propostas' | 'acompanhar' | 'contrato' | 'pagamento'
  proposalId?: string
  token?: string | null
  onProposalAccepted?: () => void
  onContractSigned?: () => void
  onContractCompleted?: () => void
  onPaid?: () => void
  heading?: { title: string; description: string }
  filter?: { value?: OrderFilter; onChange: (value?: OrderFilter) => void }
  pager?: { page: number; totalPages: number; onPage: (page: number) => void }
}

const orderNumber = (order: Order) => order.id.slice(0, 8).toUpperCase()

const tabHeadings = {
  propostas: 'Propostas do pedido',
  contrato: 'Contrato do pedido',
  pagamento: 'Pagamento do pedido',
  acompanhar: 'Acompanhamento do pedido',
}

function statusBadgeVariant(status: Order['status']) {
  if (status === 'waiting') return 'warning'
  if (status === 'progress') return 'brand'
  if (status === 'completed') return 'success'
  return 'danger'
}

function OrderStatus({ order }: { order: Order }) {
  return (
    <Badge variant={statusBadgeVariant(order.status)} dot>
      {orderStatusLabel(order)}
    </Badge>
  )
}

/** Linha visual de progresso do ciclo de vida do pedido. */
function OrderStepper({ order }: { order: Order }) {
  if (order.status === 'cancelled') return null
  const chosen = hasChosenProposal(order)
  const signed = chosen && (order.stage === 'AwaitingPayment' || order.status === 'progress' || order.status === 'completed')
  const paid = order.status === 'progress' || order.status === 'completed'
  const completed = order.status === 'completed'

  const steps = [
    { label: 'Publicado', done: true },
    { label: 'Proposta', done: chosen },
    { label: 'Contrato', done: signed },
    { label: 'Pagamento', done: paid },
    { label: 'Concluído', done: completed },
  ]
  const currentIndex = steps.findIndex((step) => !step.done)

  return (
    <ol
      aria-label="Etapas do pedido"
      className="grid grid-cols-5 gap-2 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs sm:px-5 sm:py-4"
    >
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex
        return (
          <li key={step.label} className="flex flex-col items-center gap-1.5 text-center">
            <span
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors',
                step.done
                  ? 'bg-emerald-600 text-white'
                  : isCurrent
                    ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                    : 'border border-slate-300 bg-slate-50 text-slate-400',
              )}
            >
              {step.done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                'text-[11px] font-medium leading-tight sm:text-xs',
                step.done
                  ? 'text-emerald-800'
                  : isCurrent
                    ? 'font-semibold text-brand-700'
                    : 'text-slate-400',
              )}
            >
              {step.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function OrderTabs({
  order,
  view,
}: {
  order: Order
  view?: 'propostas' | 'acompanhar' | 'contrato' | 'pagamento'
}) {
  const base = `/pedidos/${order.id}`
  const tabs = [
    { key: undefined, label: 'Detalhes', to: base },
    {
      key: 'propostas',
      label: order.proposals ? `Propostas (${order.proposals})` : 'Propostas',
      to: `${base}/propostas`,
    },
    ...(hasChosenProposal(order)
      ? [{ key: 'contrato', label: 'Contrato', to: `${base}/contrato` }]
      : []),
    ...(hasPaymentStep(order)
      ? [{ key: 'pagamento', label: 'Pagamento', to: `${base}/pagamento` }]
      : []),
    { key: 'acompanhar', label: 'Acompanhamento', to: `${base}/acompanhar` },
  ]

  return (
    <nav
      className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-slate-200"
      aria-label="Seções do pedido"
    >
      {tabs.map((tab) => {
        const active = view === tab.key
        return (
          <Link
            key={tab.label}
            to={tab.to}
            className={cn(
              'order-tab relative -mb-px border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors',
              active
                ? 'active border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900',
            )}
            aria-current={active ? 'page' : undefined}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

function NextStepCard({ order }: { order: Order }) {
  const location = useLocation()
  const step = nextStep(order)
  if (!step) return null
  return (
    <section
      className="space-y-3 rounded-xl border border-brand-200/80 bg-gradient-to-br from-brand-50 to-white p-5 shadow-2xs"
      aria-label="Próximo passo"
    >
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-700 uppercase">
        <Sparkles className="h-3.5 w-3.5 text-accent-500" aria-hidden="true" />
        <strong>Próximo passo</strong>
      </div>
      <p className="text-sm leading-relaxed text-slate-700">{step.text}</p>
      {step.to ? (
        <Button asChild size="sm">
          <Link to={step.to}>
            {step.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <Button asChild size="sm">
          <Link {...modalLink(location.pathname, location.search, 'concluir-pedido', order.id)}>
            {step.label}
          </Link>
        </Button>
      )}
    </section>
  )
}

function Tracking({ order }: { order: Order }) {
  const chosen = order.proposalList?.find((proposal) => proposal.status === 'Chosen')
  const closed = order.status === 'completed' || order.status === 'cancelled'
  const paid = !!chosen && (order.status === 'progress' || order.status === 'completed')
  const signed = !!chosen && (order.stage === 'AwaitingPayment' || paid)

  const history = [
    { label: 'Pedido criado', date: order.createdAt },
    ...(order.proposals
      ? [{ label: `${order.proposals} proposta(s) recebida(s)`, date: undefined }]
      : []),
    ...(chosen ? [{ label: `Proposta de ${chosen.providerName} escolhida`, date: undefined }] : []),
    ...(signed ? [{ label: 'Contrato assinado pelas duas partes', date: undefined }] : []),
    ...(paid ? [{ label: 'Pagamento confirmado', date: undefined }] : []),
    ...(closed
      ? [
          {
            label: order.status === 'completed' ? 'Pedido concluído' : 'Pedido cancelado',
            date: order.updatedAt,
          },
        ]
      : []),
  ]

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-8">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {closed ? 'Informações gerais e histórico' : 'Andamento do pedido'} #{orderNumber(order)}
          </h2>
          <OrderStatus order={order} />
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Pedido', value: order.title },
              { label: 'Profissional', value: chosen?.providerName ?? 'Não definido' },
              {
                label: 'Valor combinado',
                value: orderMoney(chosen?.value ?? order.chosenProposalValue),
              },
              { label: 'Prazo', value: chosen?.deadline ?? 'Não informado' },
              { label: 'Garantia', value: chosen?.warranty ?? 'Não informada' },
              {
                label: 'Última atualização',
                value: orderDate(order.updatedAt ?? order.createdAt),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900 break-words">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="space-y-3 border-t border-slate-100 pt-5">
            <h3 className="font-display text-base font-semibold text-slate-900">Histórico</h3>
            <ol className="relative ml-2.5 space-y-4 border-l-2 border-slate-200 pl-6">
              {history.map((event, index) => (
                <li key={event.label} className="relative text-sm">
                  <span
                    className={cn(
                      'absolute top-1 -left-[31px] flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-white',
                      index === history.length - 1 ? 'bg-brand-600' : 'bg-emerald-500',
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-800">
                    {event.label}
                    {event.date ? ` em ${orderDate(event.date)}` : ''}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>

      <aside className="space-y-4 lg:col-span-4">
        <NextStepCard order={order} />
      </aside>
    </div>
  )
}

function OrderDetails({ order }: { order: Order }) {
  const location = useLocation()
  const services = order.scope?.specifications
    ?.split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean)

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Card>
          <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold text-slate-400">
                Pedido #{orderNumber(order)}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 break-words">
                {order.title}
              </h2>
            </div>
            <OrderStatus order={order} />
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            <section className="space-y-3">
              <h3 className="font-display text-sm font-semibold tracking-wider text-slate-500 uppercase">
                Escopo do pedido
              </h3>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Tipo de serviço', value: order.category },
                  { label: 'Localização', value: order.location },
                  { label: 'Prioridade', value: order.scope?.urgency || 'Não informada' },
                  { label: 'Publicado em', value: orderDate(order.createdAt) },
                ].map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <dt className="text-[11px] font-medium text-slate-500">{fact.label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900 break-words">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="space-y-2 border-t border-slate-100 pt-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Descrição do problema
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap break-words">
                {order.description || 'Descrição não informada.'}
              </p>
            </section>

            {order.scope?.details && (
              <section className="space-y-2 border-t border-slate-100 pt-5">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Detalhes adicionais
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap break-words">
                  {order.scope.details}
                </p>
              </section>
            )}

            {!!services?.length && (
              <section className="space-y-2.5 border-t border-slate-100 pt-5">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Serviços necessários
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {services.map((service, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                        aria-hidden="true"
                      />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {order.status === 'cancelled' && order.cancellationReason && (
              <Alert variant="danger">
                <h3 className="font-display text-sm font-semibold">Motivo do cancelamento</h3>
                <p className="whitespace-pre-wrap">{order.cancellationReason}</p>
              </Alert>
            )}
          </CardContent>
        </Card>

        {!!order.photoUrls?.length && <OrderPhotoGallery urls={order.photoUrls} />}
      </div>

      <aside className="space-y-5 lg:col-span-4">
        <NextStepCard order={order} />

        <Card>
          <CardHeader className="pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Sobre o pedido</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
                <dt className="text-[11px] font-medium text-slate-500">Propostas recebidas</dt>
                <dd className="mt-0.5 font-display text-lg font-bold text-slate-900 tabular-nums">
                  {order.proposals}
                </dd>
              </div>
              {order.updatedAt && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
                  <dt className="text-[11px] font-medium text-slate-500">Última atualização</dt>
                  <dd className="mt-0.5 text-xs font-semibold text-slate-900">
                    {orderDate(order.updatedAt)}
                  </dd>
                </div>
              )}
            </dl>

            {order.status === 'completed' && (
              <Button asChild className="w-full">
                <Link to={`/pedidos/${order.id}/avaliar`}>
                  <Star className="h-4 w-4" aria-hidden="true" />
                  Avaliar serviço
                </Link>
              </Button>
            )}

            {canCancelOrder(order) && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                {!canEditOrder(order) && (
                  <p className="text-xs leading-relaxed text-slate-500">
                    Este pedido já recebeu propostas. A edição fica indisponível.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {canEditOrder(order) && (
                    <Button asChild variant="secondary" size="sm">
                      <Link to={`/pedidos/${order.id}/editar`}>
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Editar pedido
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="ghost-danger" size="sm">
                    <Link
                      {...modalLink(location.pathname, location.search, 'cancelar-pedido', order.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancelar pedido
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}

export function MyOrders({
  orders,
  customerId,
  orderId,
  search,
  loading,
  error,
  requiresLogin,
  onRetry,
  view,
  proposalId,
  token,
  onProposalAccepted,
  onContractSigned,
  onContractCompleted,
  onPaid,
  heading: listHeading,
  filter,
  pager,
}: Props) {
  const location = useLocation()
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [orderId, view, proposalId])

  const failure = error || (!customerId ? 'Entre na sua conta para consultar pedidos.' : '')
  const ownOrders = customerId ? customerOrders(orders, customerId) : []
  const selected =
    customerId && orderId !== undefined ? customerOrder(orders, customerId, orderId) : undefined
  const query = search.trim().toLocaleLowerCase('pt-BR')
  const visible = ownOrders.filter((order) =>
    `${order.id} ${order.title}`.toLocaleLowerCase('pt-BR').includes(query),
  )

  const filterBar = filter && (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
      {statusFilters.map((item) => {
        const active = sameFilter(filter.value, item.value)
        return (
          <button
            type="button"
            key={item.label}
            aria-pressed={active}
            onClick={() => filter.onChange(item.value)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm',
              active
                ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )

  function renderContent() {
    if (loading) {
      return (
        <div role="status" className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <span className="sr-only">Carregando pedidos…</span>
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      )
    }

    if (failure) {
      return (
        <Card className="max-w-xl" role="alert">
          <CardContent className="space-y-4 pt-6">
            <Alert variant="danger">{failure}</Alert>
            <div className="flex flex-wrap items-center gap-2.5">
              {onRetry && (
                <Button type="button" variant="secondary" onClick={onRetry}>
                  Tentar novamente
                </Button>
              )}
              {requiresLogin && (
                <Button asChild>
                  <Link
                    to="/login"
                    state={{ from: orderId === undefined ? '/pedidos' : `/pedidos/${orderId}` }}
                  >
                    Entrar novamente
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )
    }

    if (orderId !== undefined) {
      return selected ? (
        <div className="space-y-5">
          <OrderStepper order={selected} />
          <OrderTabs order={selected} view={view} />
          {view === 'propostas' ? (
            <ProposalsPanel
              key={selected.id}
              order={selected}
              token={token}
              proposalId={proposalId}
              onAccepted={onProposalAccepted}
            />
          ) : view === 'contrato' ? (
            <ContractPanel
              key={selected.id}
              order={selected}
              token={token}
              onSigned={onContractSigned}
              onBothSigned={onContractCompleted}
              onPay={hasPaymentStep(selected) ? `/pedidos/${selected.id}/pagamento` : undefined}
            />
          ) : view === 'pagamento' ? (
            <PaymentPanel key={selected.id} order={selected} token={token} onPaid={onPaid} />
          ) : view === 'acompanhar' ? (
            <Tracking order={selected} />
          ) : (
            <OrderDetails order={selected} />
          )}
        </div>
      ) : (
        <Card className="py-12 text-center" role="status">
          <CardContent className="flex flex-col items-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Pedido não encontrado
            </h2>
            <p className="text-sm text-slate-500">
              Este pedido não está disponível para sua conta.
            </p>
          </CardContent>
        </Card>
      )
    }

    if (!visible.length) {
      return (
        <div className="space-y-5">
          {filterBar}
          <Card className="py-12 text-center" role="status">
            <CardContent className="flex flex-col items-center gap-2.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ClipboardList className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {ownOrders.length
                  ? 'Nenhum pedido encontrado'
                  : filter?.value
                    ? 'Nenhum pedido neste filtro'
                    : 'Você ainda não tem pedidos'}
              </h2>
              <p className="max-w-md text-sm text-slate-500">
                {ownOrders.length
                  ? 'Tente buscar por outro identificador ou título entre os pedidos desta página.'
                  : filter?.value
                    ? 'Escolha outro filtro para ver seus demais pedidos.'
                    : 'Seus pedidos aparecerão aqui quando estiverem disponíveis.'}
              </p>
              {!ownOrders.length && !filter?.value && (
                <Button asChild className="mt-2">
                  <Link to="/pedidos/novo">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Criar pedido
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )
    }

    return (
      <div className="space-y-5">
        {filterBar}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((order) => {
            const step = nextStep(order)
            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-150 hover:border-brand-200 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-brand-700">
                      {order.category} · <span className="text-slate-400">#{orderNumber(order)}</span>
                    </span>
                    <OrderStatus order={order} />
                  </div>

                  <h2 className="font-display text-lg font-bold leading-snug text-slate-900 break-words">
                    Pedido #{orderNumber(order)} · {order.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    {order.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {order.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      Data de realização: {orderDate(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  {step &&
                    (step.to ? (
                      <Button asChild size="sm">
                        <Link to={step.to}>{step.label}</Link>
                      </Button>
                    ) : (
                      <Button asChild size="sm">
                        <Link
                          {...modalLink(
                            location.pathname,
                            location.search,
                            'concluir-pedido',
                            order.id,
                          )}
                        >
                          {step.label}
                        </Link>
                      </Button>
                    ))}
                  <Button asChild size="sm" variant={step ? 'secondary' : 'primary'}>
                    <Link
                      to={`/pedidos/${order.id}`}
                      aria-label={`Ver detalhes do pedido ${order.id}`}
                    >
                      Ver detalhes
                    </Link>
                  </Button>
                  {order.proposals > 0 && (
                    <Button asChild size="sm" variant="secondary">
                      <Link
                        to={`/pedidos/${order.id}/propostas`}
                        aria-label={`Ver propostas do pedido ${order.id}`}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Ver propostas ({order.proposals})
                      </Link>
                    </Button>
                  )}
                  {order.status === 'completed' && (
                    <Button asChild size="sm" variant="secondary">
                      <Link to={`/pedidos/${order.id}/avaliar`}>
                        <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                        Avaliar serviço
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {pager && pager.totalPages > 1 && (
          <nav
            className="flex items-center justify-center gap-3 pt-2"
            aria-label="Paginação dos pedidos"
          >
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={pager.page <= 1}
              onClick={() => pager.onPage(pager.page - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Anterior
            </Button>
            <span className="text-sm font-medium text-slate-600 tabular-nums">
              Página {pager.page} de {pager.totalPages}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={pager.page >= pager.totalPages}
              onClick={() => pager.onPage(pager.page + 1)}
            >
              Próxima
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>
    )
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1
            ref={heading}
            tabIndex={-1}
            className="font-display text-2xl font-bold text-slate-900 focus:outline-none sm:text-3xl"
          >
            {orderId === undefined
              ? listHeading?.title ?? 'Meus pedidos'
              : view
                ? tabHeadings[view]
                : 'Detalhes do pedido'}
          </h1>
          {view !== 'contrato' && (
            <p className="text-sm text-slate-500">
              {orderId === undefined
                ? listHeading?.description ??
                  'Todos os seus pedidos, do mais recente ao mais antigo. A busca considera os pedidos desta página.'
                : 'Informações do pedido selecionado.'}
            </p>
          )}
        </div>
        {view === 'contrato' && (
          <Button asChild variant="secondary" size="sm">
            <Link to="/pedidos">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Meus pedidos
            </Link>
          </Button>
        )}
      </div>

      {orderId !== undefined && view !== 'contrato' && (
        <div>
          <Button asChild variant="secondary" size="sm">
            <Link to="/pedidos">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar para meus pedidos
            </Link>
          </Button>
        </div>
      )}

      {renderContent()}
    </section>
  )
}
