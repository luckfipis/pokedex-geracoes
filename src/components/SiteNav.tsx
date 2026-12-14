import { NavLink, useLocation } from 'react-router'

export function SiteNav() {
  const { pathname } = useLocation()
  const inDex = pathname === '/' || pathname.startsWith('/pokemon')
  return (
    <nav className="site-nav" aria-label="Principal">
      <NavLink to="/" className={inDex ? 'active' : undefined}>Pokédex</NavLink>
      <NavLink to="/jogo/classico" className={pathname.startsWith('/jogo') ? 'active' : undefined}>Jogo</NavLink>
      <NavLink to="/times">Times</NavLink>
    </nav>
  )
}
