import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  FileText,
  HelpCircle,
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { Alert, Badge, Button, Card } from './ui'
import { cn } from '../lib/utils'
import {
  assistantPhotoLimit,
  photoTypes,
  type AssistantMessage,
  type AssistantReply,
  type AssistantScope,
} from '../services/dashboardApi'
import type { AssistantDraft } from '../services/orderDraftStore'
import type { NewOrder } from '../types/orders'
import { scopeToOrder } from '../services/orderDraft'

const greeting =
  'Olá! Vou ajudar a montar seu pedido. Conte o que está acontecendo e onde fica o imóvel (bairro e cidade).'

const scopeFields: { key: keyof AssistantScope; label: string }[] = [
  { key: 'titulo', label: 'Título' },
  { key: 'categoria', label: 'Categoria' },
  { key: 'descricao', label: 'Problema' },
  { key: 'detalhes', label: 'Detalhes do ambiente' },
  { key: 'localizacao', label: 'Localização' },
  { key: 'urgencia', label: 'Urgência' },
  { key: 'especificacoes', label: 'Serviço esperado' },
]

export function OrderAssistant({
  onAsk,
  onReview,
  onManual,
  initial,
  onStateChange,
  onAnalyzedPhoto,
}: {
  onAsk: (messages: AssistantMessage[], photo?: File) => Promise<AssistantReply>
  onReview: (order: NewOrder) => void
  onManual: () => void
  onAnalyzedPhoto: (photo: File) => void
  initial?: AssistantDraft
  onStateChange?: (state: AssistantDraft) => void
}) {
  const [messages, setMessages] = useState<AssistantMessage[]>(initial?.messages ?? [])
  const [scope, setScope] = useState<AssistantScope>(initial?.scope ?? {})
  const [complete, setComplete] = useState(initial?.complete ?? false)
  const [answer, setAnswer] = useState('')
  const [photo, setPhoto] = useState<File>()
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState('')
  const conversation = useRef<HTMLDivElement>(null)

  // onStateChange muda a cada render da página; só a conversa e o escopo importam.
  useEffect(() => {
    onStateChange?.({ messages, scope, complete })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, scope, complete])

  useEffect(() => {
    conversation.current?.scrollTo({ top: conversation.current.scrollHeight })
  }, [messages, waiting])

  const filled = scopeFields.filter((field) => scope[field.key]).length
  const progressPct = Math.round((filled / scopeFields.length) * 100)

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if ((!answer.trim() && !photo) || waiting) return
    const text =
      answer.trim() ||
      'Analise a foto do problema e me ajude a descrever o que está visível.'
    if (messages.length >= 29) {
      setError(
        'A conversa ficou longa. Revise o pedido ou preencha manualmente os campos que faltam.',
      )
      return
    }
    const next: AssistantMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setAnswer('')
    setError('')
    setWaiting(true)
    try {
      const reply = await onAsk(next, photo)
      if (photo) {
        onAnalyzedPhoto(photo)
        setPhoto(undefined)
      }
      setMessages([...next, { role: 'assistant', content: reply.reply }])
      setScope(reply.scope)
      setComplete(reply.complete)
    } catch (err) {
      setMessages(messages)
      setAnswer(text)
      setError(
        err instanceof Error ? err.message : 'O assistente não respondeu. Tente novamente.',
      )
    } finally {
      setWaiting(false)
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="assistant-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
            NOVO PEDIDO
          </p>
          <h1 id="assistant-title" className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Vamos resolver, juntos.
          </h1>
          <p className="text-sm text-slate-500">
            Conte o que você precisa. O assistente ajuda a organizar o escopo.
          </p>
        </div>
        <Badge variant="brand" className="px-3 py-1 text-xs">
          <Sparkles className="h-3.5 w-3.5 text-accent-500" aria-hidden="true" />
          Assistente com IA
        </Badge>
      </div>

      {/* Stepper de criação */}
      <ol
        className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-2xs sm:gap-6"
        aria-label="Etapas de criação"
      >
        <li className="flex items-center gap-2 font-semibold text-brand-700" aria-current="step">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            1
          </span>
          Conte seu problema
        </li>
        <li className="flex items-center gap-2 text-slate-500">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-xs font-semibold text-slate-500">
            2
          </span>
          Revise o escopo
        </li>
        <li className="flex items-center gap-2 text-slate-500">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-xs font-semibold text-slate-500">
            3
          </span>
          Publique o pedido
        </li>
      </ol>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Chat */}
        <Card
          className="flex flex-col overflow-hidden lg:col-span-7 xl:col-span-8"
          aria-label="Conversa com o assistente de escopo"
        >
          <header className="flex items-center gap-3.5 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-navy-900 text-white shadow-xs">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Assistente ResolvAI
              </h2>
              <p className="text-xs text-slate-500">
                Vamos transformar sua necessidade em um pedido claro.
              </p>
            </div>
          </header>

          <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-500">Progresso do escopo</span>
              <strong className="font-semibold text-brand-700 tabular-nums">{progressPct}%</strong>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <progress
              className="sr-only"
              max={scopeFields.length}
              value={filled}
              aria-label="Progresso do escopo"
            />
          </div>

          <div
            ref={conversation}
            tabIndex={0}
            role="log"
            aria-label="Conversa de criação do pedido"
            aria-relevant="additions"
            className="scrollbar-thin flex h-[clamp(240px,38vh,400px)] flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"
          >
            <div className="max-w-[88%] self-start">
              <span className="mb-1 block text-[11px] font-semibold text-slate-400">ResolvAI</span>
              <p className="rounded-2xl rounded-tl-sm border border-slate-200/70 bg-slate-100/80 px-4 py-3 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap break-words">
                {greeting}
              </p>
            </div>

            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  'max-w-[88%]',
                  message.role === 'user' ? 'self-end' : 'self-start',
                )}
              >
                <span
                  className={cn(
                    'mb-1 block text-[11px] font-semibold text-slate-400',
                    message.role === 'user' && 'text-right',
                  )}
                >
                  {message.role === 'assistant' ? 'ResolvAI' : 'Você'}
                </span>
                <p
                  className={cn(
                    'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words',
                    message.role === 'user'
                      ? 'rounded-tr-sm bg-brand-600 text-white shadow-xs'
                      : 'rounded-tl-sm border border-slate-200/70 bg-slate-100/80 text-slate-800',
                  )}
                >
                  {message.content}
                </p>
              </div>
            ))}

            {waiting && (
              <div className="max-w-[88%] self-start" role="status">
                <span className="mb-1 block text-[11px] font-semibold text-slate-400">ResolvAI</span>
                <p className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200/70 bg-slate-100/80 px-4 py-3 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-brand-600" aria-hidden="true" />
                  Pensando…
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 bg-white p-5 sm:p-6">
            <form onSubmit={send} className="space-y-3">
              <label htmlFor="assistant-answer" className="block text-sm font-semibold text-slate-700">
                Sua mensagem
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  id="assistant-answer"
                  rows={2}
                  maxLength={2000}
                  value={answer}
                  disabled={waiting}
                  placeholder="Ex.: A laje do quarto está gotejando quando chove…"
                  aria-invalid={!!error}
                  aria-describedby={error ? 'assistant-error' : undefined}
                  onChange={(event) => {
                    setAnswer(event.target.value)
                    setError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      event.currentTarget.form?.requestSubmit()
                    }
                  }}
                  className="min-w-0 flex-1 resize-y rounded-xl border border-slate-300 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none disabled:opacity-50"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-11 w-11 shrink-0 rounded-xl"
                  aria-label="Enviar mensagem"
                  disabled={waiting || (!answer.trim() && !photo)}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="assistant-photo"
                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700"
                  >
                    <ImagePlus className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    Foto para análise (opcional)
                  </label>
                  <input
                    id="assistant-photo"
                    type="file"
                    accept={photoTypes.join(',')}
                    disabled={waiting}
                    className="max-w-full text-xs text-slate-500 file:mr-2.5 file:cursor-pointer file:rounded-lg file:border file:border-brand-200 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
                    onChange={(event) => {
                      const selected = event.currentTarget.files?.[0]
                      event.currentTarget.value = ''
                      if (!selected) return
                      if (
                        !photoTypes.includes(selected.type) ||
                        !selected.size ||
                        selected.size > assistantPhotoLimit
                      ) {
                        setError('Selecione uma imagem JPG, PNG ou WebP de até 2 MB.')
                        return
                      }
                      setPhoto(selected)
                      setError('')
                    }}
                  />
                </div>
                {photo && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
                    <span className="max-w-[200px] truncate">{photo.name}</span>
                    <button
                      type="button"
                      disabled={waiting}
                      onClick={() => setPhoto(undefined)}
                      className="inline-flex items-center gap-0.5 text-brand-600 hover:text-brand-800"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Remover foto
                    </button>
                  </div>
                )}
                <small className="mt-1.5 block text-[11px] text-slate-500">
                  A foto é enviada à IA para análise. Evite imagens com dados pessoais.
                </small>
              </div>
            </form>

            {error && (
              <Alert variant="danger" id="assistant-error" role="alert">
                {error}
              </Alert>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button type="button" variant="link" onClick={onManual}>
                Prefiro preencher o formulário
              </Button>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              As respostas são geradas por IA e podem conter erros. Você revisa todos os campos
              antes de publicar.
            </p>
          </div>
        </Card>

        {/* Painel de escopo ao vivo */}
        <Card
          className="space-y-4 p-5 lg:col-span-5 xl:col-span-4"
          aria-label="Escopo em construção"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Escopo em construção
              </h2>
              <p className="text-xs text-slate-500">Seu pedido ganha forma a cada resposta.</p>
            </div>
          </div>

          <dl className="space-y-2.5">
            {scopeFields.map((field) => {
              const value = scope[field.key]
              return (
                <div
                  key={field.key}
                  className={cn(
                    'rounded-lg border px-3 py-2.5 transition-colors',
                    value
                      ? 'border-brand-200/80 bg-brand-50/50'
                      : 'border-slate-200/80 bg-slate-50/70',
                  )}
                >
                  <dt className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                    <span>{field.label}</span>
                    {value && <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />}
                  </dt>
                  <dd
                    className={cn(
                      'mt-0.5 text-xs leading-relaxed whitespace-pre-wrap break-words',
                      value ? 'font-medium text-slate-900' : 'text-slate-400',
                    )}
                  >
                    {value || 'Aguardando sua resposta'}
                  </dd>
                </div>
              )
            })}
          </dl>

          <p className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            Mais detalhes ajudam os profissionais a preparar propostas mais precisas.
          </p>

          <Button
            type="button"
            className="w-full"
            disabled={!complete || waiting}
            onClick={() => onReview(scopeToOrder(scope))}
          >
            Revisar escopo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>
      </div>
    </section>
  )
}
