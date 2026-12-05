import { useState, type FormEvent } from 'react'
import { KeyRound } from 'lucide-react'
import { Alert, Button, Card, CardContent, CardHeader, Input } from './ui'
import { passwordLimits, validateNewPassword } from '../services/passwordForm'

/** Troca de senha da conta: nova senha e confirmação. */
export function ChangePasswordForm({
  saving,
  error,
  success,
  onSubmit,
}: {
  saving: boolean
  error?: string
  success?: string
  onSubmit: (newPassword: string) => void
}) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [problem, setProblem] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const invalid = validateNewPassword(password, confirmation)
    setProblem(invalid)
    if (!invalid) onSubmit(password)
  }

  return (
    <Card>
      <CardHeader className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="password-title" className="font-display text-lg font-semibold text-slate-900">
              Alterar senha
            </h2>
            <p className="text-sm text-slate-500">
              Escolha uma senha nova com {passwordLimits.min} a {passwordLimits.max} caracteres.
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        <form className="space-y-4" onSubmit={submit} aria-labelledby="password-title">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Nova senha</span>
              <Input
                type="password"
                name="new-password"
                disabled={saving}
                required
                minLength={passwordLimits.min}
                maxLength={passwordLimits.max}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Confirmar nova senha</span>
              <Input
                type="password"
                name="confirm-password"
                disabled={saving}
                required
                minLength={passwordLimits.min}
                maxLength={passwordLimits.max}
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </label>
          </div>

          {(problem || error) && (
            <Alert variant="danger" role="alert">
              {problem || error}
            </Alert>
          )}
          {success && !problem && !error && (
            <Alert variant="success" role="status">
              {success}
            </Alert>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button variant="secondary" type="submit" disabled={saving}>
              {saving ? 'Alterando senha…' : 'Alterar senha'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
