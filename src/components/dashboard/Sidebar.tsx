import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react'
import { ChevronRight, HelpCircle, X } from 'lucide-react'
import { Icon, type IconName } from '../Icon'
import { Logo } from '../Logo'
import { Avatar } from '../ui/avatar'
import { cn } from '../../lib/utils'
import type { Dialog, NavKey, Profile } from '../../types/dashboard'

type SidebarProps = {
  mobileOpen: boolean
  setMobileOpen: Dispatch<SetStateAction<boolean>>
  activeNav: NavKey | null
  navigate: (item: NavKey) => void
  openDialog: (dialog: Dialog) => void
  profile: Profile
}

export function Sidebar({
  mobileOpen,
  setMobileOpen,
  activeNav,
  navigate,
  openDialog,
  profile,
}: SidebarProps) {
  const sidebarRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!mobileOpen) return
    const previousFocus = document.activeElement as HTMLElement | null
    const elements = sidebarRef.current?.querySelectorAll<HTMLElement>('a[href], button')
    const first = elements?.[0]
    const last = elements?.[elements.length - 1]
    first?.focus()

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
      if (event.key === 'Tab') {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      previousFocus?.focus()
    }
  }, [mobileOpen, setMobileOpen])

  function navItem(label: NavKey, icon: IconName) {
    const isActive = activeNav === label
    return (
      <button
        type="button"
        className={cn(
          'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all duration-150',
          isActive
            ? 'bg-brand-600 text-white shadow-sm shadow-navy-950/50 ring-1 ring-white/10'
            : 'text-slate-300/85 hover:bg-white/[0.06] hover:text-white',
        )}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => navigate(label)}
      >
        <Icon
          name={icon}
          size={18}
          className={cn(
            'shrink-0 transition-colors',
            isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200',
          )}
        />
        <span className="truncate">{label}</span>
      </button>
    )
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-[2px] md:hidden"
          aria-label="Fechar menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={cn(
          'sidebar fixed inset-y-0 left-0 z-50 flex w-[256px] shrink-0 flex-col border-r border-white/[0.08] bg-navy-950 text-slate-300 transition-transform duration-200 ease-out md:static md:translate-x-0',
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0',
        )}
        aria-label="Menu principal"
      >
        <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-5 pb-3">
          <div className="mb-6 flex items-center justify-between px-1.5">
            <a
              className="inline-flex items-center text-white transition-opacity hover:opacity-90"
              href="/"
              aria-label="ResolvAI — início do contratante"
              onClick={(event) => {
                event.preventDefault()
                navigate('Visão geral')
              }}
            >
              <Logo size={32} />
            </a>
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Fechar menu"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav className="scrollbar-dark flex-1 space-y-1 overflow-y-auto px-0.5">
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-slate-400/75 uppercase">
              PRINCIPAL
            </p>
            {navItem('Visão geral', 'grid')}
            {navItem('Criar pedido', 'plus')}
            {navItem('Meus pedidos', 'bag')}

            <p className="mt-6 mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-slate-400/75 uppercase">
              ACOMPANHAMENTO
            </p>
            {navItem('Propostas', 'file')}
            {navItem('Avaliações', 'star')}
          </nav>

          <div className="mt-3 border-t border-white/[0.08] pt-3">
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300/85 transition-colors hover:bg-white/[0.06] hover:text-white"
              onClick={() => openDialog('help')}
            >
              <HelpCircle className="h-[18px] w-[18px] shrink-0 text-slate-400" strokeWidth={1.8} aria-hidden="true" />
              <span className="flex-1 truncate">Central de ajuda</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="shrink-0 border-t border-white/[0.08] bg-navy-900/40 p-3">
          <button
            type="button"
            className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.06]"
            aria-label={`Abrir perfil de ${profile.name}`}
            onClick={() => openDialog('profile')}
          >
            <Avatar name={profile.name} size="md" tone="dark" />
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-semibold text-white">
                {profile.name}
              </strong>
              <small className="block text-xs text-slate-400">Contratante</small>
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-300"
              aria-hidden="true"
            />
          </button>
        </div>
      </aside>
    </>
  )
}
