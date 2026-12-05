import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, ChevronRight, Inbox } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Skeleton } from './ui/skeleton'
import { orderMoney } from '../services/orders'
import type { ProposalAlerts } from '../services/alertsApi'

/** Conteúdo do painel: carregando, erro, vazio ou a lista de propostas novas. */
export function AlertsList({
  alerts,
  failed,
  loading,
}: {
  alerts?: ProposalAlerts
  failed?: boolean
  loading?: boolean
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h2 className="font-display text-sm font-semibold text-slate-900">Novas propostas</h2>
        {alerts && alerts.total > 0 && (
          <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-semibold text-accent-600">
            {alerts.total} {alerts.total === 1 ? 'nova' : 'novas'}
          </span>
        )}
      </div>

      {loading && !alerts ? (
        <div role="status" className="space-y-2.5 py-1">
          <span className="sr-only">Carregando alertas…</span>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : !alerts ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-700">
          Não foi possível carregar os alertas agora.
        </p>
      ) : alerts.items.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 py-6 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="max-w-[260px] text-xs leading-relaxed text-slate-500">
            Nenhuma proposta nova. Quando um profissional enviar uma proposta, ela aparece aqui.
          </p>
        </div>
      ) : (
        <>
          <ul className="scrollbar-thin max-h-80 space-y-1 overflow-y-auto pr-0.5">
            {alerts.items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/pedidos/${item.orderId}/propostas/${item.id}`}
                  className="group flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-brand-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                      {item.providerName}
                    </strong>
                    <span className="block truncate text-xs text-slate-500">
                      {item.orderTitle}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-xs font-semibold text-brand-700 tabular-nums">
                      {orderMoney(item.value)}
                    </span>
                    <ChevronRight
                      className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {alerts.total > alerts.items.length && (
            <div className="border-t border-slate-100 pt-2.5">
              <Link
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
                to="/pedidos?status=Pending&stage=Open"
              >
                Ver todos os pedidos com propostas ({alerts.total - alerts.items.length} a mais)
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </>
      )}

      {failed && alerts && (
        <p role="status" className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
          Não foi possível atualizar agora; mostrando o último resultado.
        </p>
      )}
    </div>
  )
}

const badgeText = (total: number) => (total > 9 ? '9+' : String(total))

/**
 * Alertas de novas propostas na navbar (#90): contador de propostas ainda não visualizadas e, ao abrir,
 * a lista com pedido, prestador e valor.
 */
export function AlertsBell({
  alerts,
  failed,
  loading,
}: {
  alerts?: ProposalAlerts
  failed?: boolean
  loading?: boolean
}) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const total = alerts?.total ?? 0

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.search])

  const label =
    total === 0
      ? 'Alertas: nenhuma proposta nova'
      : `Alertas: ${total} ${total === 1 ? 'proposta nova' : 'propostas novas'}`

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          aria-label={label}
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
          {total > 0 && (
            <span
              className="alerts-badge absolute top-1 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
              aria-hidden="true"
            >
              {badgeText(total)}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" role="region" aria-label="Novas propostas">
        <AlertsList alerts={alerts} failed={failed} loading={loading} />
      </PopoverContent>
    </Popover>
  )
}
