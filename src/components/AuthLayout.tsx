import type { ReactNode } from 'react'
import { FileCheck2, QrCode, Sparkles } from 'lucide-react'
import { Logo } from './Logo'
import { cn } from '../lib/utils'

const highlights = [
  {
    icon: Sparkles,
    title: 'Escopo organizado com IA',
    description: 'Conte o que precisa e nossa IA estrutura o pedido para atrair os melhores profissionais.',
  },
  {
    icon: FileCheck2,
    title: 'Contrato digital transparente',
    description: 'Valor, prazo e garantia combinados e assinados por você e pelo prestador.',
  },
  {
    icon: QrCode,
    title: 'Pagamento simples via Pix',
    description: 'Gere o QR Code direto na plataforma e acompanhe cada etapa do serviço em um só lugar.',
  },
]

export function AuthLayout({
  children,
  wide = false,
}: {
  children: ReactNode
  wide?: boolean
}) {
  return (
    <main className="login-container grid min-h-dvh w-full bg-slate-50 lg:grid-cols-12">
      <section
        aria-label="Sobre a ResolvAI"
        className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:col-span-5 lg:flex xl:p-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl"
        />

        <div className="relative z-10">
          <Logo size={38} />
        </div>

        <div className="relative z-10 my-auto space-y-8 py-10">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold tracking-wide text-brand-200">
              <Sparkles className="h-3.5 w-3.5 text-accent-500" aria-hidden="true" />
              Portal do contratante
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight text-white xl:text-[2.15rem]">
              Resolva serviços do seu lar com segurança e clareza.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Publique pedidos, compare propostas lado a lado e acompanhe do orçamento até a
              entrega final.
            </p>
          </div>

          <ul className="space-y-4">
            {highlights.map((item) => {
              const HighlightIcon = item.icon
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-accent-500">
                    <HighlightIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <strong className="block text-sm font-semibold text-white">
                      {item.title}
                    </strong>
                    <p className="text-xs leading-relaxed text-slate-400">{item.description}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © 2026 ResolvAI. Conectando quem precisa a quem resolve.
        </p>
      </section>

      <section className="flex min-h-dvh flex-col items-center justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:px-10">
        <div
          className={cn(
            'w-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8',
            wide ? 'max-w-[580px]' : 'max-w-[440px]',
          )}
        >
          {children}
        </div>
      </section>
    </main>
  )
}
