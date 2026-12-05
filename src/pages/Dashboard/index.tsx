import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useMatch, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Menu, Search } from 'lucide-react'
import { toast } from 'sonner'
import { MyOrders } from '../MyOrders'
import { useCustomerSession } from '../../services/useCustomerSession'
import { useDashboardData, useOrderDetail, useOrdersList } from '../../services/useDashboardData'
import { orderStageFilters, toOrder, type OrderStageFilter, type OrderStatusDto } from '../../services/dashboardApi'
import { canCancelOrder } from '../../services/orders'
import { Modal } from '../../components/Modal'
import { NewOrderPage } from '../NewOrder'
import { EditOrderPage } from '../EditOrder'
import { ReviewOrderPage } from '../ReviewOrder'
import { HelpPage } from '../Help'
import { AccountPage } from '../Account'
import { CancelOrderModal } from '../../components/CancelOrderModal'
import { CompleteOrderModal } from '../../components/CompleteOrderModal'
import { AlertsBell } from '../../components/AlertsBell'
import { Breadcrumb } from '../../components/Breadcrumb'
import { breadcrumbFor } from '../../services/breadcrumb'
import { useProposalAlerts } from '../../services/useProposalAlerts'
import { useReviewSummary } from '../../services/useReviewSummary'
import { useModalRoute } from '../../services/modalRoute'
import { legacyModalTarget } from '../../services/legacyModals'
import { Sidebar } from '../../components/dashboard/Sidebar'
import { DashboardOverview } from '../../components/dashboard/DashboardOverview'
import { Alert, Avatar, Button, Card, CardContent, Skeleton } from '../../components/ui'
import type { Order } from '../../types/orders'
import type { Dialog, NavKey, OrderTarget, Tab } from '../../types/dashboard'

const orderStatuses: OrderStatusDto[] = ['Pending', 'InProgress', 'Completed', 'Cancelled']
/** Destino de cada item do menu; "Propostas" e "Avaliações" são Meus pedidos já filtrado. */
const destinations: Record<Exclude<NavKey, 'Criar pedido'>, string> = {
  'Visão geral': '/',
  'Meus pedidos': '/pedidos',
  'Propostas': '/pedidos?status=Pending&stage=Open',
  'Avaliações': '/pedidos?status=Completed',
}
const listHeadings: Partial<Record<NavKey, { title: string; description: string }>> = {
  'Propostas': {
    title: 'Propostas',
    description: 'Pedidos que estão recebendo propostas. Abra um pedido para comparar as ofertas dos profissionais.',
  },
  'Avaliações': {
    title: 'Avaliações',
    description: 'Seus serviços concluídos. Abra um pedido para avaliar o profissional.',
  },
}

function DashboardSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Carregando sua conta e seus pedidos…</span>
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  )
}

export function Dashboard() {
  const routerNavigate = useNavigate()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
  }, [location.pathname])

  const { orderId } = useParams()
  const newOrderRoute = !!useMatch('/pedidos/novo')
  const editRoute = !!useMatch('/pedidos/:orderId/editar')
  const reviewRoute = !!useMatch('/pedidos/:orderId/avaliar')
  const helpRoute = !!useMatch('/ajuda')
  const accountRoute = !!useMatch('/conta')
  const viewingOrders = !!useMatch('/pedidos/*') && !newOrderRoute && !editRoute && !reviewRoute
  const proposalsRoute = !!useMatch('/pedidos/:orderId/propostas')
  const proposalMatch = useMatch('/pedidos/:orderId/propostas/:proposalId')
  const trackingRoute = !!useMatch('/pedidos/:orderId/acompanhar')
  const contractRoute = !!useMatch('/pedidos/:orderId/contrato')
  const paymentRoute = !!useMatch('/pedidos/:orderId/pagamento')
  const returnTo = location.pathname + location.search

  const session = useCustomerSession()
  const dashboard = useDashboardData(session.accessToken, session.customerId)
  const alerts = useProposalAlerts(session.accessToken, location.pathname + location.search)
  const detail = useOrderDetail(orderId, session.accessToken)
  const [reviewRevision, setReviewRevision] = useState(0)
  const reviews = useReviewSummary(session.accessToken, reviewRevision)

  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = orderStatuses.find((status) => status === searchParams.get('status'))
  const stageFilter: OrderStageFilter | undefined =
    statusFilter === 'Pending'
      ? orderStageFilters.find((stage) => stage === searchParams.get('stage'))
      : undefined
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1)

  function updateList(changes: {
    status?: OrderStatusDto | null
    stage?: OrderStageFilter | null
    page?: number
  }) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (changes.status !== undefined) {
        if (changes.status) next.set('status', changes.status)
        else next.delete('status')
      }
      if (changes.stage !== undefined) {
        if (changes.stage) next.set('stage', changes.stage)
        else next.delete('stage')
      }
      if (changes.page && changes.page > 1) next.set('page', String(changes.page))
      else next.delete('page')
      return next
    })
  }

  const urlModal = useModalRoute(['cancelar-pedido', 'concluir-pedido'] as const)
  const orderModal =
    urlModal.current === 'cancelar-pedido' || urlModal.current === 'concluir-pedido'
  const reviewId = orderModal ? urlModal.order ?? orderId : undefined
  const ownDetail = useOrderDetail(
    reviewId && reviewId !== orderId ? reviewId : undefined,
    session.accessToken,
  )
  const reviewOrder = reviewId && reviewId === orderId ? detail : ownDetail
  const ordersList = useOrdersList(
    session.accessToken,
    viewingOrders && !orderId,
    statusFilter,
    page,
    10,
    stageFilter,
  )
  const orderView =
    proposalsRoute || proposalMatch
      ? 'propostas'
      : contractRoute
        ? 'contrato'
        : paymentRoute
          ? 'pagamento'
          : trackingRoute
            ? 'acompanhar'
            : undefined

  const [tab, setTab] = useState<Tab>('all')
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const completedList = useOrdersList(
    session.accessToken,
    location.pathname === '/' && !!dashboard.data,
    'Completed',
    1,
    3,
  )

  const orders =
    dashboard.data?.summary.recentOrders.map((dto) => toOrder(dto, session.customerId!)) ?? []
  const profile = {
    name: dashboard.data?.user.name ?? 'Minha conta',
    location: 'Localização não informada',
  }
  const activeNav: NavKey | null = newOrderRoute
    ? 'Criar pedido'
    : editRoute
      ? 'Meus pedidos'
      : reviewRoute
        ? 'Avaliações'
        : helpRoute || accountRoute
          ? null
          : !viewingOrders
            ? 'Visão geral'
            : orderId
              ? 'Meus pedidos'
              : statusFilter === 'Pending' && stageFilter === 'Open'
                ? 'Propostas'
                : statusFilter === 'Completed'
                  ? 'Avaliações'
                  : 'Meus pedidos'

  function notify(message: string) {
    toast.success(message)
  }

  function openDialog(value: Dialog) {
    setMobileOpen(false)
    if (value === 'profile') routerNavigate('/conta')
    else if (value === 'help') routerNavigate('/ajuda')
    else if (value === 'create' && dashboard.data && !dashboard.data.user.cpf)
      routerNavigate('/cadastro/finalizar?next=%2Fpedidos%2Fnovo')
    else if (value === 'create') routerNavigate('/pedidos/novo')
  }

  const stateNotice = (location.state as { notice?: string } | null)?.notice
  useEffect(() => {
    if (!stateNotice) return
    toast.success(stateNotice)
    routerNavigate(location.pathname + location.search, { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateNotice])

  function orderChanged(message: string) {
    reviewOrder.retry()
    ordersList.retry()
    dashboard.retry()
    urlModal.close()
    notify(message)
  }

  function orderEdited(id: string) {
    detail.retry()
    ordersList.retry()
    dashboard.retry()
    notify('Pedido atualizado.')
    routerNavigate(`/pedidos/${id}`, { replace: true })
  }

  function orderCreated(createdId: string) {
    dashboard.retry()
    notify('Pedido publicado com sucesso!')
    routerNavigate(`/pedidos/${createdId}`, { replace: true })
  }

  function navigate(item: NavKey) {
    setMobileOpen(false)
    if (item === 'Criar pedido') {
      openDialog('create')
      return
    }
    setTab('all')
    setSearch('')
    routerNavigate(destinations[item])
  }

  function openOrder(order: Order, target: OrderTarget = 'detalhes') {
    routerNavigate(`/pedidos/${order.id}${target === 'propostas' ? '/propostas' : ''}`)
  }

  function viewCompleted() {
    navigate('Avaliações')
  }

  const searchable = !orderId && (viewingOrders || location.pathname === '/')
  const failure = session.error || dashboard.error?.message
  const legacyTarget = legacyModalTarget(location.pathname, location.search)
  if (legacyTarget) return <Navigate to={legacyTarget} replace />
  if (!session.loading && !session.error && !session.customerId) {
    return <Navigate to="/login" replace state={{ from: returnTo }} />
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-900">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-brand-700 focus:shadow-lg"
        href="#main"
      >
        Pular para o conteúdo
      </a>

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activeNav={activeNav}
        navigate={navigate}
        openDialog={openDialog}
        profile={profile}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:hidden"
              aria-label="Abrir menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Breadcrumb crumbs={breadcrumbFor(location.pathname, activeNav ?? undefined)} />
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {searchable && (
              <label className="group flex h-9 items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-100/75 px-3 text-slate-500 transition-all focus-within:border-brand-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500/15">
                <Search className="h-4 w-4 shrink-0 text-slate-400 group-focus-within:text-brand-600" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Buscar pedido..."
                  aria-label="Buscar pedido"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setTab('all')
                  }}
                  className="w-28 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:w-44 lg:w-56"
                />
              </label>
            )}

            {session.accessToken && (
              <AlertsBell alerts={alerts.data} failed={alerts.failed} loading={alerts.loading} />
            )}

            <button
              type="button"
              className="hidden rounded-full transition-transform hover:scale-105 sm:inline-flex"
              aria-label="Abrir meu perfil"
              onClick={() => openDialog('profile')}
            >
              <Avatar name={profile.name} size="sm" tone="light" />
            </button>
          </div>
        </header>

        <main
          ref={main}
          id="main"
          tabIndex={-1}
          className="scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain focus:outline-none"
        >
          <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {session.loading || dashboard.loading ? (
              <DashboardSkeleton />
            ) : failure ? (
              <Card className="mx-auto max-w-xl" role="alert">
                <CardContent className="space-y-4 pt-6">
                  <Alert variant="danger">
                    <h1 className="font-display text-base font-semibold">
                      Não foi possível carregar sua conta
                    </h1>
                    <p>{failure}</p>
                  </Alert>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      onClick={session.error ? session.retry : dashboard.retry}
                    >
                      Tentar novamente
                    </Button>
                    {dashboard.error?.status === 401 && (
                      <Button asChild variant="primary">
                        <Link to="/login" state={{ from: returnTo }}>
                          Entrar novamente
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : newOrderRoute ? (
              dashboard.data && !dashboard.data.user.cpf ? (
                <Navigate to="/cadastro/finalizar?next=%2Fpedidos%2Fnovo" replace />
              ) : (
                session.accessToken &&
                session.customerId && (
                  <NewOrderPage
                    token={session.accessToken}
                    customerId={session.customerId}
                    onCreated={orderCreated}
                  />
                )
              )
            ) : helpRoute ? (
              <HelpPage />
            ) : accountRoute ? (
              <AccountPage
                token={session.accessToken}
                customerId={session.customerId}
                onUpdated={dashboard.retry}
              />
            ) : reviewRoute && orderId && session.accessToken ? (
              <ReviewOrderPage
                orderId={orderId}
                token={session.accessToken}
                order={detail.data ? toOrder(detail.data, session.customerId!) : undefined}
                loading={detail.loading}
                error={detail.error}
                onSaved={() => setReviewRevision((value) => value + 1)}
                onRetry={detail.retry}
              />
            ) : editRoute && orderId && session.accessToken ? (
              <EditOrderPage
                orderId={orderId}
                token={session.accessToken}
                order={detail.data ? toOrder(detail.data, session.customerId!) : undefined}
                loading={detail.loading}
                error={detail.error}
                onSaved={() => orderEdited(orderId)}
                onRetry={detail.retry}
              />
            ) : viewingOrders ? (
              <MyOrders
                orders={
                  orderId
                    ? detail.data
                      ? [toOrder(detail.data, session.customerId!)]
                      : []
                    : ordersList.data?.items.map((dto) => toOrder(dto, session.customerId!)) ?? []
                }
                customerId={session.customerId}
                search={search}
                orderId={orderId}
                view={orderView}
                token={session.accessToken}
                proposalId={proposalMatch?.params.proposalId}
                onProposalAccepted={() => {
                  detail.retry()
                  ordersList.retry()
                  dashboard.retry()
                  notify('Proposta aceita. Leia o contrato e assine para seguir.')
                  if (orderId) routerNavigate(`/pedidos/${orderId}/contrato`, { replace: true })
                }}
                onContractSigned={() => {
                  detail.retry()
                  notify('Contrato assinado.')
                }}
                onContractCompleted={() => {
                  detail.retry()
                  ordersList.retry()
                  notify('As duas partes assinaram o contrato. Já dá para pagar.')
                }}
                onPaid={() => {
                  detail.retry()
                  ordersList.retry()
                  dashboard.retry()
                  notify('Pagamento confirmado. O serviço está em andamento.')
                }}
                loading={orderId ? detail.loading : ordersList.loading}
                error={
                  orderId
                    ? detail.error?.status === 404
                      ? undefined
                      : detail.error?.message
                    : ordersList.error?.message
                }
                requiresLogin={(orderId ? detail.error : ordersList.error)?.status === 401}
                onRetry={orderId ? detail.retry : ordersList.retry}
                heading={activeNav ? listHeadings[activeNav] : undefined}
                filter={
                  orderId
                    ? undefined
                    : {
                        value: statusFilter && { status: statusFilter, stage: stageFilter },
                        onChange: (value) =>
                          updateList({
                            status: value?.status ?? null,
                            stage: value?.stage ?? null,
                          }),
                      }
                }
                pager={
                  orderId || !ordersList.data
                    ? undefined
                    : {
                        page,
                        totalPages: ordersList.data.totalPages,
                        onPage: (value) => updateList({ page: value }),
                      }
                }
              />
            ) : (
              dashboard.data && (
                <DashboardOverview
                  orders={orders}
                  summary={dashboard.data.summary}
                  reviews={reviews}
                  completed={{
                    orders:
                      completedList.data?.items.map((dto) =>
                        toOrder(dto, session.customerId!),
                      ) ?? [],
                    loading: completedList.loading,
                    error: completedList.error?.message,
                  }}
                  onViewCompleted={viewCompleted}
                  profile={profile}
                  tab={tab}
                  setTab={setTab}
                  search={search}
                  setSearch={setSearch}
                  navigate={navigate}
                  openDialog={openDialog}
                  openOrder={openOrder}
                />
              )
            )}
          </div>
        </main>
      </div>

      {!session.loading && orderModal && reviewOrder.error && !reviewOrder.data && (
        <Modal
          size="sm"
          title={urlModal.current === 'concluir-pedido' ? 'Confirmar conclusão' : 'Cancelar pedido'}
          onClose={urlModal.close}
          footer={
            <Button type="button" variant="secondary" onClick={urlModal.close}>
              Fechar
            </Button>
          }
        >
          <Alert variant="danger" role="alert">
            {reviewOrder.error.status === 404
              ? 'Este pedido não está disponível para sua conta.'
              : reviewOrder.error.message}
          </Alert>
        </Modal>
      )}

      {!session.loading &&
        urlModal.current === 'cancelar-pedido' &&
        session.accessToken &&
        reviewOrder.data &&
        (canCancelOrder(toOrder(reviewOrder.data, session.customerId!)) ? (
          <CancelOrderModal
            key={`${session.accessToken}:${reviewOrder.data.id}`}
            order={toOrder(reviewOrder.data, session.customerId!)}
            token={session.accessToken}
            onClose={urlModal.close}
            onCancelled={() => orderChanged('Pedido cancelado.')}
          />
        ) : (
          <Modal
            size="sm"
            title="Cancelar pedido"
            onClose={urlModal.close}
            footer={
              <Button type="button" variant="secondary" onClick={urlModal.close}>
                Fechar
              </Button>
            }
          >
            <Alert variant="warning" role="alert">
              Este pedido não pode mais ser alterado: ele já foi cancelado, concluído, está em
              andamento ou já recebeu propostas.
            </Alert>
          </Modal>
        ))}

      {!session.loading &&
        urlModal.current === 'concluir-pedido' &&
        session.accessToken &&
        reviewOrder.data &&
        (toOrder(reviewOrder.data, session.customerId!).status === 'progress' ? (
          <CompleteOrderModal
            key={`${session.accessToken}:${reviewOrder.data.id}`}
            order={toOrder(reviewOrder.data, session.customerId!)}
            token={session.accessToken}
            onClose={urlModal.close}
            onCompleted={() => orderChanged('Serviço concluído. Você já pode avaliar o prestador.')}
          />
        ) : (
          <Modal
            size="sm"
            title="Confirmar conclusão"
            onClose={urlModal.close}
            footer={
              <Button type="button" variant="secondary" onClick={urlModal.close}>
                Fechar
              </Button>
            }
          >
            <Alert variant="warning" role="alert">
              Somente pedidos em andamento podem ser concluídos.
            </Alert>
          </Modal>
        ))}
    </div>
  )
}
