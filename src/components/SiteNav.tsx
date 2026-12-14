import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useIsMobile } from '../lib/useIsMobile'

const PAGES: { to: string; label: string; starts: string[]; icon: ReactNode }[] = [
  { to: '/', label: 'Menu', starts: [], icon: <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" /> },
  { to: '/pokedex', label: 'Pokédex', starts: ['/pokedex', '/pokemon'],
    icon: <><rect x="4" y="2.5" width="16" height="19" rx="2.5" /><circle cx="9" cy="7" r="1.8" /><path d="M8 12h8v5H8z" /></> },
  { to: '/jogo/classico', label: 'Jogo', starts: ['/jogo'], icon: <path d="M7.500 8a4.500 4.500 0 1 1 6.500 4c-1.400.7-2 1.500-2 3v.5M12 20.500v.1" /> },
  { to: '/times', label: 'Times', starts: ['/times'], icon: <path d="M3 5h5v6H3zM9.500 5h5v6h-5zM16 5h5v6h-5zM3 13h5v6H3zM9.500 13h5v6h-5zM16 13h5v6h-5z" /> },
]

export function SiteNav() {
  const { pathname } = useLocation()
  const mobile = useIsMobile()
  if (pathname === '/') return null // a tela de abertura já é o menu
  const isCurrent = (starts: string[]) => starts.some((s) => pathname.startsWith(s))

  if (mobile) {
    return (
      <nav className="tabbar" aria-label="Principal">
        {PAGES.map(({ to, label, starts, icon }) => (
          <Link key={to} to={to} aria-current={isCurrent(starts) ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinejoin="round" strokeLinecap="round">{icon}</svg>
            {label}
          </Link>
        ))}
      </nav>
    )
  }
  return (
    <nav className="site-nav" aria-label="Principal">
      {PAGES.map(({ to, label, starts }) => (
        <NavLink key={to} to={to} className={to === '/' ? 'site-nav-home' : isCurrent(starts) ? 'active' : undefined}>{label}</NavLink>
      ))}
    </nav>
  )
}
