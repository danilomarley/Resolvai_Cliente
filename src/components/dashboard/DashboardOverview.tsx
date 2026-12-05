import { ArrowRight, Check, ChevronRight, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import { Icon, type IconName } from '../Icon'
import { OrdersPanel } from './OrdersPanel'
import { Alert, Button, Card, CardFooter, CardHeader, Skeleton } from '../ui'
import { cn } from '../../lib/utils'
import type { Order } from '../../types/orders'
import type { Dialog, NavKey, OrderTarget, Profile, Tab } from '../../types/dashboard'
import type { HomeSummary } from '../../services/dashboardApi'
import { orderMoney } from '../../services/orders'
import type { ReviewSummary } from '../../services/reviews'

type Props = {
  reviews?: { data?: ReviewSummary; loading: boolean; error?: string }
  orders: Order[]
  summary: HomeSummary
  completed: { orders: Order[]; loading: boolean; error?: string }
  profile: Profile
  tab: Tab
  setTab: (tab: Tab) => void
  search: string
  setSearch: (search: string) => void
  navigate: (item: NavKey) => void
  openDialog: (dialog: Dialog) => void
  openOrder: (order: Order, target?: OrderTarget) => void
  onViewCompleted: () => void
}

type StatTone = 'blue' | 'purple' | 'green' | 'amber'

type Stat = {
  label: string
  value: string
  icon: IconName
  tone: StatTone
  detail: string
  detailIcon: IconName
  action?: () => void
}

const toneStyles: Record<StatTone, { tile: string; detail: string }> = {
  blue: {
    tile: 'bg-brand-50 text-brand-600 ring-1 ring-brand-100',
    detail: 'text-emerald-700',
  },
  purple: {
    tile: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
    detail: 'text-violet-700',
  },
  green: {
    tile: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
    detail: 'text-emerald-700',
  },
  amber: {
    tile: 'bg-amber-50 text-amber-700 ring-1 ring-amber-100',
    detail: 'text-slate-500',
  },
}

const twoDigits = (value: number) => String(value).padStart(2, '0')
const plural = (value: number, singular: string, pluralWord: string) =>
  `${value} ${value === 1 ? singular : pluralWord}`

export function DashboardOverview({
  orders,
  summary,
  reviews,
  completed,
  profile,
  tab,
  setTab,
  search,
  setSearch,
  navigate,
  openDialog,
  openOrder,
  onViewCompleted,
}: Props) {
  const counts = summary.orders
  const active = counts.active ?? counts.pending + counts.inProgress
  const newThisWeek = counts.createdLast7Days
  const proposals = summary.proposals

  const stats: Stat[] = [
    {
      label: 'Pedidos ativos',
      value: twoDigits(active),
      icon: 'bag',
      tone: 'blue',
      detailIcon: 'trend',
      detail:
        newThisWeek === undefined
          ? 'Recebendo propostas ou em andamento'
          : newThisWeek > 0
            ? `+${plural(newThisWeek, 'novo', 'novos')} nesta semana`
            : 'Nenhum pedido novo nesta semana',
      action: () => navigate('Meus pedidos'),
    },
    {
      label: 'Propostas recebidas',
      value: proposals ? twoDigits(proposals.awaitingDecision) : '—',
      icon: 'file',
      tone: 'purple',
      detailIcon: 'clock',
      detail: !proposals
        ? 'Propostas indisponíveis no momento'
        : proposals.unviewed > 0
          ? `${plural(proposals.unviewed, 'proposta', 'propostas')} para conferir`
          : 'Suas propostas estão em dia',
      action: () => navigate('Propostas'),
    },
    {
      label: 'Serviços concluídos',
      value: twoDigits(counts.completed),
      icon: 'circleCheck',
      tone: 'green',
      detailIcon: 'check',
      detail: counts.completed > 0 ? 'Tudo certo por aqui' : 'Nenhum serviço concluído ainda',
      action: onViewCompleted,
    },
    {
      label: 'Sua avaliação',
      value:
        reviews?.data?.averageRating?.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) ?? '—',
      icon: 'star',
      tone: 'amber',
      detailIcon: 'star',
      detail: reviews?.loading
        ? 'Carregando avaliações…'
        : reviews?.error
          ? reviews.error
          : !reviews?.data
            ? 'Avaliações indisponíveis'
            : reviews.data.count === 0
              ? 'Nenhuma avaliação enviada'
              : `${plural(reviews.data.count, 'avaliação enviada', 'avaliações enviadas')} · média das suas notas`,
      action: onViewCompleted,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
          TUDO SOB CONTROLE
        </p>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Olá, {profile.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-500">
          Um lar bem cuidado começa por aqui. Vamos resolver?
        </p>
      </div>

      {/* Hero compacto orientado à ação */}
      <section
        aria-labelledby="welcome-title"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-brand-800 px-6 py-6 text-white shadow-md sm:px-8 sm:py-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-accent-500/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-[11px] font-semibold tracking-[0.1em] text-brand-100 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-accent-500" aria-hidden="true" />
              Menos complicação. Mais solução.
            </span>
            <h2
              id="welcome-title"
              className="font-display text-2xl font-bold leading-tight text-white sm:text-[1.75rem]"
            >
              Seu próximo projeto.{' '}
              <span className="text-brand-200">A gente ajuda a resolver.</span>
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Encontre o profissional certo e acompanhe cada detalhe do serviço em um só lugar.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <Button
              type="button"
              variant="accent"
              size="lg"
              className="shadow-lg shadow-navy-950/40"
              onClick={() => openDialog('create')}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Criar pedido
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-300/90">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Escopo com IA · Contrato digital · Pix
            </span>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Resumo da sua conta"
      >
        {stats.map((stat) => {
          const style = toneStyles[stat.tone]
          const content = (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{stat.label}</span>
                <span
                  className={cn(
                    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                    style.tile,
                  )}
                >
                  <Icon name={stat.icon} size={18} />
                </span>
              </div>
              <strong className="mt-2 block font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {stat.value}
              </strong>
              <span
                className={cn(
                  'mt-2.5 flex items-center gap-1.5 text-xs font-medium',
                  style.detail,
                )}
              >
                <Icon name={stat.detailIcon} size={13} className="shrink-0" />
                <span className="truncate">{stat.detail}</span>
              </span>
            </>
          )

          return stat.action ? (
            <button
              type="button"
              key={stat.label}
              onClick={stat.action}
              className="group rounded-xl border border-slate-200/80 bg-white p-5 text-left shadow-[var(--shadow-card)] transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[var(--shadow-card-hover)]"
            >
              {content}
            </button>
          ) : (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200/80 bg-white p-5 text-left shadow-[var(--shadow-card)]"
            >
              {content}
            </article>
          )
        })}
      </section>

      {/* Pedidos ativos + Serviços concluídos */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <OrdersPanel
            orders={orders}
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            openDialog={openDialog}
            openOrder={openOrder}
          />
        </div>

        <Card className="flex flex-col overflow-hidden lg:col-span-5 xl:col-span-4" aria-labelledby="completed-title">
          <CardHeader className="flex-row items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-0.5">
              <h2
                id="completed-title"
                className="font-display text-base font-semibold text-slate-900"
              >
                Serviços concluídos
              </h2>
              <p className="text-xs text-slate-500">
                Serviços finalizados e valores combinados.
              </p>
            </div>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-50 px-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
              {counts.completed}
            </span>
          </CardHeader>

          <div className="divide-y divide-slate-100 px-5">
            {completed.loading ? (
              <div role="status" className="space-y-3 py-4">
                <span className="sr-only">Carregando serviços concluídos…</span>
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : completed.error ? (
              <div className="py-4">
                <Alert variant="danger" role="alert">
                  {completed.error}
                </Alert>
              </div>
            ) : completed.orders.length ? (
              completed.orders.map((order) => (
                <button
                  type="button"
                  key={order.id}
                  onClick={() => openOrder(order)}
                  className="group flex w-full items-center gap-3.5 py-4 text-left transition-colors"
                >
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-600">
                    <Icon name={order.icon} size={18} />
                    <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                      {order.title}
                    </strong>
                    <span className="block truncate text-xs text-slate-500">{order.category}</span>
                    <span className="mt-1 block text-xs font-semibold text-slate-700 tabular-nums">
                      {orderMoney(order.chosenProposalValue)}
                    </span>
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600"
                    aria-hidden="true"
                  />
                </button>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                Nenhum serviço concluído ainda. Quando um pedido for finalizado, ele aparece aqui.
              </p>
            )}
          </div>

          <CardFooter className="p-0">
            <button
              type="button"
              onClick={onViewCompleted}
              className="flex w-full items-center justify-center gap-2 py-3.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50/50 hover:text-brand-700"
            >
              Ver histórico de serviços
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </CardFooter>
        </Card>
      </div>

      <footer className="border-t border-slate-200/70 pt-5 text-xs text-slate-400">
        <span>© 2026 ResolvAI. Conectando quem precisa a quem resolve.</span>
      </footer>
    </div>
  )
}
