import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, ShieldCheck, UserCircle2 } from 'lucide-react'
import { ApiError } from '../services/api'
import {
  changePassword,
  getProfile,
  updateProfile,
  type CompleteRegistration,
  type Profile,
  type ProfileContact,
} from '../services/accountApi'
import { ChangePasswordForm } from './ChangePasswordForm'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  NativeSelect,
  Skeleton,
} from './ui'
import { states } from '../services/registrationForm'
import { orderDate } from '../services/orders'
import { customerSession } from '../services/session'

const asError = (error: unknown) =>
  error instanceof ApiError
    ? error
    : new ApiError(0, 'Não foi possível consultar sua conta. Tente novamente.')
const onlyDigits = (value: string) => value.replace(/\D/g, '')

type Props = { token: string | null; customerId: string | null; onCompleted: () => void }
type FormField = (name: string) => string

function AddressAndContactFields({
  disabled,
  profile,
  contactType,
  setContactType,
}: {
  disabled: boolean
  profile?: Profile
  contactType: ProfileContact['tipo']
  setContactType: (value: ProfileContact['tipo']) => void
}) {
  const address = profile?.endereco
  const contact = profile?.contato
  return (
    <>
      <fieldset
        disabled={disabled}
        className="space-y-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
      >
        <legend className="px-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Endereço principal
        </legend>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>CEP</span>
          <Input
            name="cep"
            required
            maxLength={9}
            inputMode="numeric"
            autoComplete="postal-code"
            pattern={'(\\d{8}|\\d{5}-\\d{3})'}
            placeholder="00000-000"
            defaultValue={address?.cep}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Logradouro</span>
          <Input
            name="logradouro"
            required
            maxLength={200}
            autoComplete="address-line1"
            defaultValue={address?.logradouro}
          />
        </label>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Número</span>
            <Input name="numero" required maxLength={20} defaultValue={address?.numero} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Complemento (opcional)</span>
            <Input
              name="complemento"
              maxLength={200}
              autoComplete="address-line2"
              defaultValue={address?.complemento}
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Bairro</span>
          <Input name="bairro" required maxLength={120} defaultValue={address?.bairro} />
        </label>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Cidade</span>
            <Input
              name="cidade"
              required
              maxLength={120}
              autoComplete="address-level2"
              defaultValue={address?.cidade}
            />
          </label>
          <div className="space-y-1.5">
            <label htmlFor="account-state" className="block text-sm font-medium text-slate-700">
              Estado
            </label>
            <NativeSelect
              id="account-state"
              name="estado"
              required
              defaultValue={address?.estado ?? ''}
              autoComplete="address-level1"
            >
              <option value="" disabled>
                Selecione
              </option>
              {states.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </NativeSelect>
          </div>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Apelido do endereço (opcional)</span>
          <Input
            name="apelido"
            maxLength={60}
            placeholder="Ex.: Casa"
            defaultValue={address?.apelido}
          />
        </label>
      </fieldset>

      <fieldset
        disabled={disabled}
        className="space-y-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
      >
        <legend className="px-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Contato principal
        </legend>
        <div className="space-y-1.5">
          <label htmlFor="account-contact-type" className="block text-sm font-medium text-slate-700">
            Tipo de contato
          </label>
          <NativeSelect
            id="account-contact-type"
            value={contactType}
            onChange={(event) => setContactType(event.target.value as ProfileContact['tipo'])}
          >
            <option value="telefone">Telefone</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email_alt">E-mail alternativo</option>
          </NativeSelect>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{contactType === 'email_alt' ? 'E-mail alternativo' : 'Número de contato'}</span>
          <Input
            name="contato"
            required
            maxLength={60}
            type={contactType === 'email_alt' ? 'email' : 'tel'}
            autoComplete={contactType === 'email_alt' ? 'email' : 'tel'}
            defaultValue={contact?.valor}
          />
        </label>
      </fieldset>
    </>
  )
}

function changedFields(form: HTMLFormElement, profile: Profile, contactType: string) {
  const data = new FormData(form)
  const field = (name: string) => String(data.get(name) ?? '').trim()
  const address = profile.endereco
  const saved: Record<string, string> = {
    name: profile.user.name ?? '',
    logradouro: address?.logradouro ?? '',
    numero: address?.numero ?? '',
    complemento: address?.complemento ?? '',
    bairro: address?.bairro ?? '',
    cidade: address?.cidade ?? '',
    estado: address?.estado ?? '',
    apelido: address?.apelido ?? '',
    contato: profile.contato?.valor ?? '',
  }
  if (onlyDigits(field('cep')) !== onlyDigits(address?.cep ?? '')) return true
  if (contactType !== (profile.contato?.tipo ?? 'telefone')) return true
  return Object.keys(saved).some((name) => field(name) !== saved[name].trim())
}

function readAddress(field: FormField): CompleteRegistration['endereco'] {
  return {
    logradouro: field('logradouro'),
    numero: field('numero'),
    complemento: field('complemento') || undefined,
    bairro: field('bairro'),
    cidade: field('cidade'),
    estado: field('estado'),
    cep: onlyDigits(field('cep')),
    apelido: field('apelido') || undefined,
  }
}

export function AccountSettings({ token, customerId, onCompleted }: Props) {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile>()
  const [loadError, setLoadError] = useState<ApiError>()
  const [saveError, setSaveError] = useState<ApiError>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [contactType, setContactType] = useState<ProfileContact['tipo']>('telefone')
  const submission = useRef<AbortController>()
  const user = profile?.user
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordRound, setPasswordRound] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError(undefined)
    if (!token || !customerId) {
      setProfile(undefined)
      setLoadError(new ApiError(401, 'Entre na sua conta para consultar o cadastro.'))
      setLoading(false)
      return () => controller.abort()
    }
    getProfile(token, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        if (data.user.id.toLowerCase() !== customerId.toLowerCase() || !data.user.isActive) {
          throw new ApiError(401, 'Sua conta não possui um perfil ativo na API.')
        }
        setProfile(data)
        if (data.contato) setContactType(data.contato.tipo)
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(asError(error))
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [token, customerId, attempt])

  useEffect(() => () => submission.current?.abort(), [])

  async function run(action: (signal: AbortSignal) => Promise<void>) {
    if (submission.current) return
    const controller = new AbortController()
    submission.current = controller
    setSaving(true)
    setSuccess('')
    setSaveError(undefined)
    try {
      await action(controller.signal)
    } catch (error) {
      if (!controller.signal.aborted) setSaveError(asError(error))
    } finally {
      if (!controller.signal.aborted) {
        setSaving(false)
        submission.current = undefined
      }
    }
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user?.cpf || !token || !dirty) return
    const form = new FormData(event.currentTarget)
    const field: FormField = (name) => String(form.get(name) ?? '').trim()
    await run(async (signal) => {
      const updated = await updateProfile(
        token,
        {
          name: field('name'),
          endereco: readAddress(field),
          contato: { tipo: contactType, valor: field('contato') },
        },
        signal,
      )
      setProfile(updated)
      setSuccess('Dados da conta atualizados.')
      setDirty(false)
      onCompleted()
    })
  }

  async function savePassword(newPassword: string) {
    if (!token || passwordSaving) return
    setPasswordSaving(true)
    setPasswordError('')
    setPasswordSuccess('')
    try {
      await changePassword(newPassword, token)
      setPasswordSuccess('Senha alterada com sucesso.')
      setPasswordRound((value) => value + 1)
    } catch (error) {
      setPasswordError(
        error instanceof ApiError
          ? error.message
          : 'Não foi possível alterar a senha. Tente novamente.',
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  function logout() {
    submission.current?.abort()
    customerSession.clear()
    navigate('/login', { replace: true })
  }

  const logoutButton = (
    <Button variant="ghost-danger" type="button" onClick={logout}>
      <LogOut className="h-4 w-4" aria-hidden="true" />
      Sair da conta
    </Button>
  )

  if (loading) {
    return (
      <div role="status" className="max-w-3xl space-y-4">
        <span className="sr-only">Carregando dados da conta…</span>
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (loadError || !user) {
    return (
      <Card className="max-w-xl" role="alert">
        <CardContent className="space-y-4 pt-6">
          <Alert variant="danger">
            {loadError?.message ?? 'Não foi possível consultar sua conta.'}
          </Alert>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
              Tentar novamente
            </Button>
            {loadError?.status === 401 && (
              <Button asChild>
                <Link to="/login">Entrar novamente</Link>
              </Button>
            )}
            {logoutButton}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Card aria-labelledby="account-data-title">
        <CardHeader className="flex-row items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <UserCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="account-data-title" className="font-display text-lg font-semibold text-slate-900">
              Dados da conta
            </h2>
          </div>
          <Badge variant={user.isActive ? 'success' : 'danger'} dot>
            {user.isActive ? 'Ativa' : 'Inativa'}
          </Badge>
        </CardHeader>

        <CardContent className="pt-5">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'E-mail de acesso', value: user.email },
              {
                label: 'Tipo de conta',
                value:
                  user.role === 'Cliente'
                    ? 'Contratante'
                    : user.role === 'Admin'
                      ? 'Administrador'
                      : user.role,
              },
              { label: 'Situação da conta', value: user.isActive ? 'Ativa' : 'Inativa' },
              { label: 'Conta criada em', value: orderDate(user.createdAt) },
              {
                label: 'Cadastro',
                value: user.cpf ? 'Finalizado' : 'Pendente de finalização',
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
        </CardContent>
      </Card>

      {success && (
        <Alert variant="success" role="status">
          {success}
        </Alert>
      )}

      {user.cpf ? (
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">Editar dados</h2>
            <p className="text-sm text-slate-500">
              Atualize seu nome, endereço principal e contato. O CPF não pode ser alterado.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <form
              className="space-y-5"
              onSubmit={saveChanges}
              key={`editar-${attempt}`}
              onChange={(event) => {
                const select =
                  event.currentTarget.querySelector<HTMLSelectElement>('#account-contact-type')
                if (profile)
                  setDirty(changedFields(event.currentTarget, profile, select?.value ?? contactType))
              }}
            >
              <fieldset
                disabled={saving}
                className="space-y-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
              >
                <legend className="px-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Identificação
                </legend>
                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  <span>Nome</span>
                  <Input
                    name="name"
                    required
                    maxLength={200}
                    autoComplete="name"
                    defaultValue={user.name}
                  />
                </label>
                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  <span>CPF</span>
                  <Input value={user.cpf} disabled readOnly />
                </label>
              </fieldset>

              <AddressAndContactFields
                disabled={saving}
                profile={profile}
                contactType={contactType}
                setContactType={setContactType}
              />

              {saveError && (
                <Alert variant="danger" role="alert">
                  <p>{saveError.message}</p>
                  {saveError.status === 401 && (
                    <Link to="/login" className="font-semibold underline">
                      Entrar novamente
                    </Link>
                  )}
                </Alert>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                {!dirty && !saving && (
                  <span id="account-save-hint" className="text-xs text-slate-500">
                    Nenhuma alteração para salvar.
                  </span>
                )}
                <Button
                  type="submit"
                  disabled={saving}
                  aria-disabled={!dirty || saving}
                  aria-describedby={!dirty && !saving ? 'account-save-hint' : undefined}
                >
                  {saving ? 'Salvando…' : 'Salvar alterações'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card role="status">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Finalizar cadastro
              </h2>
              <p className="text-sm text-slate-500">
                Informe seu CPF, endereço principal e contato para poder criar pedidos.
              </p>
            </div>
            <Button asChild>
              <Link to="/cadastro/finalizar">Finalizar cadastro</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <ChangePasswordForm
        key={`senha-${passwordRound}`}
        saving={passwordSaving}
        error={passwordError}
        success={passwordSuccess}
        onSubmit={savePassword}
      />

      <Card aria-labelledby="account-session-title">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-0.5">
              <h2 id="account-session-title" className="font-display text-base font-semibold text-slate-900">
                Sessão
              </h2>
              <p className="text-sm text-slate-500">
                Encerre o acesso a esta conta neste aparelho.
              </p>
            </div>
          </div>
          {logoutButton}
        </CardContent>
      </Card>
    </div>
  )
}
