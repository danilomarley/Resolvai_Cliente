import { FormEvent, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react'
import { Logo } from '../../components/Logo'
import { AuthLayout } from '../../components/AuthLayout'
import { Alert, Button, Input, Label } from '../../components/ui'
import { customerSession } from '../../services/session'
import { login } from '../../services/dashboardApi'
import { authApi } from '../../services/authApi'
import { safeReturnPath } from '../../services/returnPath'

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [view, setView] = useState<'login' | 'verify-email' | 'reset-password' | 'success'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const resetting = useRef(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setError('')
    try {
      setLoading(true)
      const result = await login(email, password)
      customerSession.save(result)
      navigate(safeReturnPath(location.state?.from), { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyEmail(event: FormEvent) {
    event.preventDefault()
    setError('')
    try {
      setLoading(true)
      await authApi.requestPasswordRecovery(email)
      setRecoveryCode('')
      setView('reset-password')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar e-mail.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event: FormEvent) {
    event.preventDefault()
    if (resetting.current) return
    setError('')
    if (!/^\d{6}$/.test(recoveryCode)) {
      return setError('Informe o código de recuperação de 6 dígitos.')
    }
    if (newPassword.length < 8) {
      return setError('A nova senha deve ter no mínimo 8 caracteres.')
    }
    if (newPassword !== confirmPassword) {
      return setError('As senhas não coincidem.')
    }

    try {
      setLoading(true)
      resetting.current = true
      await authApi.resetPassword(email, recoveryCode, newPassword)
      setRecoveryCode('')
      setNewPassword('')
      setConfirmPassword('')
      setView('success')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao redefinir a senha.')
    } finally {
      resetting.current = false
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <header className="mb-6 text-center">
        <h1 className="mb-3 flex items-center justify-center text-navy-900">
          <Logo size={40} />
        </h1>
        {view === 'login' && (
          <p className="text-sm text-slate-500">
            Bem-vindo de volta! Faça login na sua conta.
          </p>
        )}
        {view === 'verify-email' && (
          <p className="text-sm text-slate-500">
            Informe seu e-mail para receber o código de recuperação.
          </p>
        )}
        {view === 'reset-password' && (
          <p className="text-sm leading-relaxed text-slate-500">
            Se houver uma conta para este e-mail, você receberá um código de recuperação. Informe o
            código e defina sua nova senha.
          </p>
        )}
      </header>

      {error && (
        <Alert variant="danger" role="alert" className="mb-5">
          {error}
        </Alert>
      )}

      {view === 'login' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="email"
                id="email"
                maxLength={320}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                disabled={loading}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Senha</Label>
              <a
                href="#recuperar-senha"
                className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
                onClick={(e) => {
                  e.preventDefault()
                  setError('')
                  setView('verify-email')
                }}
              >
                Esqueceu a senha?
              </a>
            </div>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type={showPassword ? 'text' : 'password'}
                id="password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                className="pr-10 pl-10"
              />
              <button
                type="button"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full" disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar'}
          </Button>

          <p className="pt-3 text-center text-sm text-slate-500">
            Ainda não tem conta?{' '}
            <Link
              to="/cadastro"
              className="font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
            >
              Crie uma agora
            </Link>
          </p>
        </form>
      )}

      {view === 'verify-email' && (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="emailVerify">E-mail</Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="email"
                id="emailVerify"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                disabled={loading}
                className="pl-10"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Verificando…' : 'Avançar'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => {
              setError('')
              setView('login')
            }}
            disabled={loading}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao Login
          </Button>
        </form>
      )}

      {view === 'reset-password' && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="recoveryCode">Código de recuperação</Label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="recoveryCode"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                placeholder="000000"
                value={recoveryCode}
                disabled={loading}
                onChange={(event) =>
                  setRecoveryCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                }
                className="pl-10 tracking-widest"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">Nova Senha</Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo de 8 caracteres"
                required
                disabled={loading}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                required
                disabled={loading}
                className="pl-10"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Salvando…' : 'Confirmar Nova Senha'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => {
              setError('')
              setView('login')
            }}
            disabled={loading}
          >
            Cancelar
          </Button>
        </form>
      )}

      {view === 'success' && (
        <div className="space-y-5 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-slate-900">Senha alterada!</h2>
            <p className="text-sm text-slate-500">
              Sua senha foi atualizada com sucesso. Você já pode fazer login.
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => {
              setView('login')
              setPassword('')
            }}
          >
            Ir para o Login
          </Button>
        </div>
      )}
    </AuthLayout>
  )
}
