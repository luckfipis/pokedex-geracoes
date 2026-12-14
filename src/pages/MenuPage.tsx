import type { KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { DeviceIcon } from '../components/device/DeviceIcon'
import { useTitle } from '../lib/useTitle'

const art = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`

/** Abre sem carregar os dados: só as imagens desta tela. */
export function MenuPage() {
  useTitle('Pokédex, jogo e times')

  const moveFocus = (e: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    const links = [...e.currentTarget.querySelectorAll('a')]
    const current = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (current === -1) return
    e.preventDefault()
    links[(current + step + links.length) % links.length].focus()
  }

  return (
    <main className="menu">
      <h1>Por onde começar?</h1>
      <nav className="menu-doors" aria-label="Menu" onKeyDown={moveFocus}>
        <Link className="door door-dex" to="/pokedex">
          <span className="door-art" aria-hidden="true">
            <DeviceIcon generation={1} />
            <img className="die-cut" src={art(6)} alt="" width="475" height="475" />
          </span>
          <span className="door-title">Pokédex</span>
          <span className="door-text">Os 1025 Pokémon, cada um no aparelho da sua época.</span>
        </Link>
        <Link className="door door-game" to="/jogo/classico">
          <span className="door-art" aria-hidden="true">
            <img className="door-shadow" src={art(448)} alt="" width="475" height="475" />
          </span>
          <span className="door-title">Jogo</span>
          <span className="door-text">Adivinhe o Pokémon do dia ou jogue à vontade.</span>
        </Link>
        <Link className="door door-team" to="/times">
          <span className="door-art" aria-hidden="true">
            {[727, 445, 812].map((id) => <img key={id} className="die-cut" src={art(id)} alt="" width="475" height="475" />)}
          </span>
          <span className="door-title">Times</span>
          <span className="door-text">Monte seis Pokémon para as batalhas em dupla.</span>
        </Link>
      </nav>
    </main>
  )
}
