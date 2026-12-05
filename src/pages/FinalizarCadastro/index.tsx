import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { AuthLayout } from '../../components/AuthLayout'
import { CompleteRegistrationForm } from '../../components/CompleteRegistrationForm'
import { Alert, Button, Skeleton } from '../../components/ui'
import { nextAfterRegistration } from '../../services/returnPath'
import { useCustomerSession } from '../../services/useCustomerSession'
import { useDashboardData } from '../../services/useDashboardData'
import { useFinalizeRegistration } from '../../services/useFinalizeRegistration'

const formId = 'finalizar-cadastro'

/**
 * Finalizar cadastro (documento, endereço e contato): etapa obrigatória para criar pedidos.
 */
export function FinalizarCadastro() {
  const location = useLocation()
  const navigate = useNavigate()
  const session = useCustomerSession()
  const account = useDashboardData(session.accessToken, session.customerId)
  const next = nextAfterRegistration(location.search)
  const { saving, error, submit } = useFinalizeRegistration(
    session.accessToken,
    session.customerId,
    () => navigate(next, { replace: true, state: { notice: 'Cadastro finalizado com sucesso.' } }),
  )

  if (!session.loading && !session.error && !session.customerId) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
    )
  }
  if (account.data?.user.cpf) return <Navigate to={next} replace />

  const creating = next === '/pedidos/novo'

  return (
    <AuthLayout wide>
      <header className="mb-6 text-center">
        <div className="mb-3 flex justify-center text-navy-900">
          <Logo size={38} />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Finalizar cadastro</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {creating
            ? 'Para criar um pedido, precisamos concluir seu cadastro. Leva menos de um minuto.'
            : 'Informe seu documento, endereço principal e contato para usar todos os recursos.'}
        </p>
      </header>

      {session.loading || account.loading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Carregando seus dados…</span>
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : session.error || account.error ? (
        <div className="space-y-4" role="alert">
          <Alert variant="danger">
            <p>{session.error || account.error?.message}</p>
          </Alert>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={session.error ? session.retry : account.retry}
            >
              Tentar novamente
            </Button>
            {account.error?.status === 401 && (
              <Button asChild variant="secondary">
                <Link to="/login" state={{ from: location.pathname + location.search }}>
                  Entrar novamente
                </Link>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <CompleteRegistrationForm
            id={formId}
            defaultName={account.data?.user.name}
            disabled={saving}
            error={error}
            onSubmit={submit}
          />
          <Button type="submit" form={formId} size="lg" className="w-full" disabled={saving}>
            {saving ? 'Finalizando cadastro…' : 'Finalizar cadastro'}
          </Button>
          <div className="pt-1 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 hover:underline"
            >
              Agora não
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  )
}
