import { NavLink, useLocation } from 'react-router'

export function SiteNav() {
  const { pathname } = useLocation()
  if (pathname === '/') return null // a tela de abertura já é o menu
  const active = (...starts: string[]) => (starts.some((s) => pathname.startsWith(s)) ? 'active' : undefined)
  return (
    <nav className="site-nav" aria-label="Principal">
      <NavLink to="/" className="site-nav-home">Menu</NavLink>
      <NavLink to="/pokedex" className={active('/pokedex', '/pokemon')}>Pokédex</NavLink>
      <NavLink to="/jogo/classico" className={active('/jogo')}>Jogo</NavLink>
      <NavLink to="/times" className={active('/times')}>Times</NavLink>
    </nav>
  )
}
