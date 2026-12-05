import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, Input, NativeSelect } from './ui'
import { lookupCep } from '../services/cep'
import type { CompleteRegistration } from '../services/accountApi'
import {
  buildRegistration,
  emptyRegistration,
  maskCep,
  maskCpf,
  maskPhone,
  states,
  type ContactType,
  type RegistrationFormValues,
} from '../services/registrationForm'

type CepStatus = 'idle' | 'loading' | 'notfound' | 'error'

/**
 * Formulário único de finalização de cadastro (documento, endereço e contato).
 */
export function CompleteRegistrationForm({
  id,
  defaultName = '',
  disabled,
  error,
  onSubmit,
}: {
  id: string
  defaultName?: string
  disabled: boolean
  error?: string
  onSubmit: (payload: CompleteRegistration) => void
}) {
  const [form, setForm] = useState<RegistrationFormValues>(() => emptyRegistration(defaultName))
  const [problem, setProblem] = useState('')
  const [cepStatus, setCepStatus] = useState<CepStatus>('idle')
  const numberRef = useRef<HTMLInputElement>(null)
  const set = <K extends keyof RegistrationFormValues>(field: K, value: RegistrationFormValues[K]) =>
    setForm((current) => ({ ...current, [field]: value }))

  useEffect(() => {
    setForm((current) => (current.name ? current : { ...current, name: defaultName }))
  }, [defaultName])

  useEffect(() => {
    if (form.cep.replace(/\D/g, '').length !== 8) {
      setCepStatus('idle')
      return
    }
    const controller = new AbortController()
    setCepStatus('loading')
    lookupCep(form.cep, controller.signal)
      .then((address) => {
        if (controller.signal.aborted) return
        if (!address) {
          setCepStatus('notfound')
          return
        }
        setForm((current) => ({
          ...current,
          logradouro: address.logradouro || current.logradouro,
          bairro: address.bairro || current.bairro,
          cidade: address.cidade || current.cidade,
          estado: states.includes(address.estado) ? address.estado : current.estado,
        }))
        setCepStatus('idle')
        numberRef.current?.focus()
      })
      .catch(() => {
        if (!controller.signal.aborted) setCepStatus('error')
      })
    return () => controller.abort()
  }, [form.cep])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = buildRegistration(form)
    if ('error' in result) {
      setProblem(result.error)
      return
    }
    setProblem('')
    onSubmit(result.payload)
  }

  const emailContact = form.contactType === 'email_alt'
  const message = problem || error

  return (
    <form id={id} className="space-y-5" onSubmit={submit} noValidate>
      <fieldset
        disabled={disabled}
        className="space-y-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
      >
        <legend className="px-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Identificação
        </legend>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Nome completo</span>
          <Input
            name="name"
            required
            maxLength={200}
            autoComplete="name"
            value={form.name}
            onChange={(event) => set('name', event.target.value)}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>CPF</span>
          <Input
            name="cpf"
            required
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            value={form.cpf}
            onChange={(event) => set('cpf', maskCpf(event.target.value))}
            aria-describedby={`${id}-cpf-hint`}
          />
        </label>
        <small id={`${id}-cpf-hint`} className="block text-xs text-slate-500">
          Confira o CPF antes de enviar: ele não pode ser alterado depois.
        </small>
      </fieldset>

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
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            value={form.cep}
            onChange={(event) => set('cep', maskCep(event.target.value))}
          />
        </label>
        {cepStatus !== 'idle' && (
          <small role="status" className="flex items-center gap-1.5 text-xs text-slate-600">
            {cepStatus === 'loading' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" aria-hidden="true" />
                Buscando endereço…
              </>
            )}
            {cepStatus === 'notfound' && 'CEP não encontrado. Preencha o endereço manualmente.'}
            {cepStatus === 'error' &&
              'Não foi possível buscar o CEP. Preencha o endereço manualmente.'}
          </small>
        )}
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Logradouro</span>
          <Input
            name="logradouro"
            required
            maxLength={200}
            autoComplete="address-line1"
            value={form.logradouro}
            onChange={(event) => set('logradouro', event.target.value)}
          />
        </label>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Número</span>
            <Input
              ref={numberRef}
              name="numero"
              required
              maxLength={20}
              value={form.numero}
              onChange={(event) => set('numero', event.target.value)}
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Complemento (opcional)</span>
            <Input
              name="complemento"
              maxLength={200}
              autoComplete="address-line2"
              value={form.complemento}
              onChange={(event) => set('complemento', event.target.value)}
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Bairro</span>
          <Input
            name="bairro"
            required
            maxLength={120}
            value={form.bairro}
            onChange={(event) => set('bairro', event.target.value)}
          />
        </label>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Cidade</span>
            <Input
              name="cidade"
              required
              maxLength={120}
              autoComplete="address-level2"
              value={form.cidade}
              onChange={(event) => set('cidade', event.target.value)}
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Estado</span>
            <NativeSelect
              name="estado"
              required
              autoComplete="address-level1"
              value={form.estado}
              onChange={(event) => set('estado', event.target.value)}
            >
              <option value="" disabled>
                Selecione
              </option>
              {states.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </NativeSelect>
          </label>
        </div>
      </fieldset>

      <fieldset
        disabled={disabled}
        className="space-y-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
      >
        <legend className="px-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Contato principal
        </legend>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Tipo de contato</span>
          <NativeSelect
            name="contactType"
            value={form.contactType}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                contactType: event.target.value as ContactType,
                contactValue: '',
              }))
            }
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="telefone">Telefone</option>
            <option value="email_alt">E-mail alternativo</option>
          </NativeSelect>
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{emailContact ? 'E-mail alternativo' : 'Número de contato'}</span>
          <Input
            name="contactValue"
            required
            type={emailContact ? 'email' : 'tel'}
            inputMode={emailContact ? 'email' : 'numeric'}
            autoComplete={emailContact ? 'email' : 'tel-national'}
            maxLength={emailContact ? 254 : 15}
            placeholder={emailContact ? 'nome@exemplo.com' : '(00) 00000-0000'}
            value={form.contactValue}
            onChange={(event) =>
              set(
                'contactValue',
                emailContact ? event.target.value : maskPhone(event.target.value),
              )
            }
          />
        </label>
      </fieldset>

      {message && (
        <Alert variant="danger" role="alert">
          {message}
        </Alert>
      )}
    </form>
  )
}
