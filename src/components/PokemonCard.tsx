import { Link, useLocation } from 'react-router'
import type { Pokemon } from '../data/types'
import { dexNumber } from '../lib/dexNumber'
import { thumb } from '../lib/thumb'
import { typeStyle } from '../lib/typeTheme'

/** Figurinha: borda branca, fundo na cor dos tipos. Leva junto os filtros da lista, para o "Voltar". */
export function PokemonCard({ pokemon, current, secret }: { pokemon: Pokemon; current?: boolean; secret?: boolean }) {
  const { pathname, search, state } = useLocation()
  const origin = pathname === '/pokedex' ? { search } : state
  return (
    <Link className="sticker" data-entry style={typeStyle(pokemon.types)} to={`/pokemon/${pokemon.slug}`} state={origin} aria-current={current ? 'page' : undefined}>
      <span className="sticker-art">
        <img src={thumb(pokemon.id)} alt="" loading="lazy" decoding="async" width="240" height="240"
          onError={(e) => { if (e.currentTarget.src !== pokemon.image) e.currentTarget.src = pokemon.image }} />
      </span>
      <span className="sticker-label">
        <span className="sticker-number">{secret ? '????' : dexNumber(pokemon.id)}</span>
        <span className="sticker-name">{pokemon.name}</span>
      </span>
    </Link>
  )
}
