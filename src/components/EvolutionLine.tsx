import type { Evolution, Pokemon } from '../data/types'
import { PokemonCard } from './PokemonCard'

/** Árvore: cada Pokémon aparece uma vez, seguido dos ramos com o método de cada um. */
export function EvolutionLine({ dex, evolutions, currentId }: { dex: Pokemon[]; evolutions: Evolution[]; currentId: number }) {
  const root = evolutions.find((e) => !evolutions.some((x) => x.to === e.from))!.from
  const branch = (id: number) => {
    const next = evolutions.filter((e) => e.from === id)
    return (
      <div className="evo-branch">
        <PokemonCard pokemon={dex[id - 1]} current={id === currentId} />
        {next.length > 0 && (
          <ul className={next.length > 3 ? 'evo-next evo-many' : 'evo-next'}>
            {next.map((e) => <li key={e.to}><span className="evo-how">{e.how}</span>{branch(e.to)}</li>)}
          </ul>
        )}
      </div>
    )
  }
  return branch(root)
}
