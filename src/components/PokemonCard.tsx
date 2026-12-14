import { Link, useLocation } from 'react-router'
import type { Pokemon } from '../data/types'
import { dexNumber } from '../lib/dexNumber'
import { typeStyle } from '../lib/typeTheme'

/** Figurinha: borda branca, fundo na cor dos tipos. Leva junto os filtros da lista, para o "Voltar". */
export function PokemonCard({ pokemon, current }: { pokemon: Pokemon; current?: boolean }) {
  const { pathname, search, state } = useLocation()
  const origin = pathname === '/pokedex' ? { search } : state
  return (
    <Link className="sticker" style={typeStyle(pokemon.types)} to={`/pokemon/${pokemon.slug}`} state={origin} aria-current={current ? 'page' : undefined}>
      <span className="sticker-art"><img src={pokemon.image} alt="" loading="lazy" decoding="async" width="475" height="475" /></span>
      <span className="sticker-label">
        <span className="sticker-number">{dexNumber(pokemon.id)}</span>
        <span className="sticker-name">{pokemon.name}</span>
      </span>
    </Link>
  )
}
