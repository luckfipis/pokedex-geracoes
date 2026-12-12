import type { CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import type { Pokemon } from '../data/types'
import { dexNumber } from '../lib/dexNumber'
import { TYPE_COLORS } from '../lib/typeTheme'

/** Figurinha: borda branca, fundo na cor dos tipos. Leva junto os filtros da lista, para o "Voltar". */
export function PokemonCard({ pokemon, current }: { pokemon: Pokemon; current?: boolean }) {
  const { pathname, search, state } = useLocation()
  const origin = pathname === '/' ? { search } : state
  const [first, second = first] = pokemon.types
  const style = { '--t1': TYPE_COLORS[first], '--t2': TYPE_COLORS[second] } as CSSProperties
  return (
    <Link className="sticker" style={style} to={`/pokemon/${pokemon.slug}`} state={origin} aria-current={current ? 'page' : undefined}>
      <span className="sticker-art"><img src={pokemon.image} alt="" loading="lazy" decoding="async" width="475" height="475" /></span>
      <span className="sticker-label">
        <span className="sticker-number">{dexNumber(pokemon.id)}</span>
        <span className="sticker-name">{pokemon.name}</span>
      </span>
    </Link>
  )
}
