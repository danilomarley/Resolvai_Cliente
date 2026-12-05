import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { Crumb } from '../services/breadcrumb'

/** Trilha "Meu espaço > ... > tela atual": a tela atual é o último item e não tem link. */
export function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className="min-w-0" aria-label="Você está em">
      <ol className="breadcrumb-trail flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <li className="hidden items-center sm:flex">
          <Link to="/" className="transition-colors hover:text-slate-900">
            Meu espaço
          </Link>
        </li>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li
              key={`${index}-${crumb.label}`}
              className={isLast ? 'flex min-w-0 items-center gap-1.5' : 'hidden min-w-0 items-center gap-1.5 sm:flex'}
            >
              <ChevronRight
                className={isLast ? 'hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:block' : 'h-3.5 w-3.5 shrink-0 text-slate-400'}
                aria-hidden="true"
              />
              {crumb.to && !isLast ? (
                <Link to={crumb.to} className="truncate transition-colors hover:text-slate-900">
                  {crumb.label}
                </Link>
              ) : (
                <strong aria-current="page" className="truncate font-semibold text-slate-900">
                  {crumb.label}
                </strong>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
