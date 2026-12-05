import { ArrowRight, Calendar, FileText, MapPin, Plus, Search, ShieldCheck } from 'lucide-react'
import { Icon } from '../Icon'
import { Badge, Button, Card, CardFooter, CardHeader } from '../ui'
import { cn } from '../../lib/utils'
import type { Order } from '../../types/orders'
import type { Dialog, OrderTarget, Tab } from '../../types/dashboard'
import { orderDate, orderStatusLabel } from '../../services/orders'

type OrdersPanelProps = {
  orders: Order[]
  tab: Tab
  setTab: (tab: Tab) => void
  search: string
  setSearch: (search: string) => void
  openDialog: (dialog: Dialog) => void
  openOrder: (order: Order, target?: OrderTarget) => void
}

function statusVariant(status: Order['status']) {
  if (status === 'waiting') return 'warning'
  if (status === 'progress') return 'success'
  if (status === 'completed') return 'success'
  return 'danger'
}

export function OrdersPanel({
  orders,
  tab,
  setTab,
  search,
  setSearch,
  openDialog,
  openOrder,
}: OrdersPanelProps) {
  const visibleOrders = orders.filter(
    (order) =>
      (tab === 'all' || order.status === tab) &&
      `${order.title} ${order.category}`
        .toLocaleLowerCase('pt-BR')
        .includes(search.toLocaleLowerCase('pt-BR')),
  )

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all', label: 'Todos' },
    { id: 'waiting', label: 'Pendentes' },
    { id: 'progress', label: 'Em andamento' },
  ]

  return (
    <Card id="orders" aria-labelledby="orders-title" className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between gap-3 pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h2
              id="orders-title"
              className="font-display text-base font-semibold text-slate-900"
            >
              Seus pedidos
            </h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-slate-100 px-1.5 text-xs font-semibold text-slate-600 tabular-nums">
              {orders.length}
            </span>
          </div>
          <p className="text-xs text-slate-500">Acompanhe o que está acontecendo.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => openDialog('create')}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Novo pedido
        </Button>
      </CardHeader>

      <div
        className="flex gap-5 border-b border-slate-100 px-5 sm:px-6"
        role="tablist"
        aria-label="Filtrar pedidos"
      >
        {tabs.map((item, index) => {
          const selected = tab === item.id
          return (
            <button
              type="button"
              key={item.id}
              id={`tab-${item.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls="order-list"
              tabIndex={selected ? 0 : -1}
              className={cn(
                'relative flex items-center gap-1.5 pb-3 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm',
                selected
                  ? 'text-brand-700 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand-600'
                  : 'text-slate-500 hover:text-slate-800',
              )}
              onClick={() => setTab(item.id)}
              onKeyDown={(event) => {
                if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
                  event.preventDefault()
                  const next =
                    event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? tabs.length - 1
                        : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) %
                          tabs.length
                  setTab(tabs[next].id)
                  document.getElementById(`tab-${tabs[next].id}`)?.focus()
                }
              }}
            >
              {item.label}
              {item.id === 'all' && (
                <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700 tabular-nums">
                  {orders.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div
        id="order-list"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        tabIndex={0}
        className="space-y-3 p-5 focus:outline-none sm:p-6"
      >
        {visibleOrders.length ? (
          visibleOrders.map((order) => {
            const hasProposals = order.status === 'waiting' && order.proposals > 0
            return (
              <article
                key={order.id}
                className="rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-150 hover:border-brand-200/90 hover:shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                        order.icon === 'drop'
                          ? 'bg-brand-50 text-brand-600 ring-1 ring-brand-100'
                          : 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
                      )}
                    >
                      <Icon name={order.icon} size={19} />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-brand-700">{order.category}</span>
                        <span className="text-slate-400">#{order.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <h3 className="font-display text-base font-semibold leading-snug text-slate-900 break-words">
                        {order.title}
                      </h3>
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{order.location}</span>
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusVariant(order.status)} dot>
                    {orderStatusLabel(order)}
                  </Badge>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    {order.status === 'waiting' ? (
                      <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                    Criado em {orderDate(order.createdAt)}
                  </span>

                  <Button
                    type="button"
                    size="sm"
                    variant={hasProposals ? 'primary' : 'secondary'}
                    onClick={() => openOrder(order, hasProposals ? 'propostas' : 'detalhes')}
                  >
                    Ver detalhes
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            )
          })
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Nenhum pedido encontrado
            </h3>
            <p className="max-w-xs text-sm text-slate-500">
              Tente outra busca ou crie um novo pedido.
            </p>
            <Button
              type="button"
              variant="link"
              className="mt-1"
              onClick={() => {
                setSearch('')
                setTab('all')
              }}
            >
              Limpar filtros
            </Button>
          </div>
        )}
      </div>

      <CardFooter className="justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
        <span>Do primeiro contato à entrega, tudo em um só lugar.</span>
      </CardFooter>
    </Card>
  )
}
