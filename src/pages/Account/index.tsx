import { AccountSettings } from '../../components/AccountSettings'

/** Minha conta (/conta): dados do cadastro, edição de nome, endereço e contato, troca de senha e saída. */
export function AccountPage({
  token,
  customerId,
  onUpdated,
}: {
  token: string | null
  customerId: string | null
  onUpdated: () => void
}) {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Minha conta</h1>
        <p className="text-sm text-slate-500">Seus dados de cadastro, contato e acesso.</p>
      </div>
      <AccountSettings
        key={`${customerId}:${token}`}
        token={token}
        customerId={customerId}
        onCompleted={onUpdated}
      />
    </section>
  )
}
