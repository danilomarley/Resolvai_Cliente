import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import { Logo } from '../../components/Logo'
import { Button } from '../../components/ui'

/** Endereços que não existem no app (rota coringa). */
export function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-4 py-12 text-center"
    >
      <div className="mb-8 text-navy-900">
        <Logo size={38} />
      </div>
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-600 uppercase">ERRO 404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        O endereço que você acessou não existe ou foi movido.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link to="/">
          <Home className="h-4 w-4" aria-hidden="true" />
          Ir para o início
        </Link>
      </Button>
    </main>
  )
}
