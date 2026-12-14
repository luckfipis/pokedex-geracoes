import { memo, startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PokemonCard } from '../components/PokemonCard'
import type { Pokemon } from '../data/types'
import { scrambledOrder, type Scramble } from '../game/scramble'
import { hasOpened, rememberOpened, useReturnToOpened } from '../lib/returnToList'
import { searchPokemon } from '../lib/search'

const PAGE = 120

/** A Pokédex bagunçada: fora de ordem, sem regiões, números nem filtros. Só a busca por nome continua. */
export function DexScrambled({ dex, scramble }: { dex: Pokemon[]; scramble: Scramble }) {
  useReturnToOpened()
  const [params, setParams] = useSearchParams()
  const text = params.get('q') ?? ''
  const query = useDeferredValue(text)
  const order = useMemo(() => scrambledOrder(dex, scramble.seed), [dex, scramble.seed])
  // Número denunciaria a região, então só vale o nome.
  const found = useMemo(() => (/\d/.test(query) && !/[a-z]/i.test(query) ? [] : searchPokemon(order, { text: query })), [order, query])

  return (
    <main className="dex-messy" onClickCapture={rememberOpened}>
      <header>
        <h1>Que bagunça!</h1>
        <p>A Pokédex está embaralhada enquanto você joga o modo Descrição. Acerte o Pokémon para arrumar tudo.</p>
        <Link className="button" to={scramble.path}>Voltar ao jogo</Link>
        <label className="field">
          <span>Procurar pelo nome</span>
          <input type="search" value={text} autoComplete="off" placeholder="Ex.: Gengar"
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
        </label>
      </header>
      {found.length === 0 ? <p className="notice" role="status">Nenhum Pokémon com esse nome.</p> : <Pile list={found} />}
    </main>
  )
}

const Pile = memo(function Pile({ list }: { list: Pokemon[] }) {
  const [shown, setShown] = useState(hasOpened() ? list.length : PAGE)
  useEffect(() => {
    if (shown >= list.length) return
    const timer = setTimeout(() => startTransition(() => setShown((n) => n + PAGE)), 30)
    return () => clearTimeout(timer)
  }, [shown, list.length])
  return <div className="sticker-grid messy-grid">{list.slice(0, shown).map((p) => <PokemonCard key={p.id} pokemon={p} secret />)}</div>
})
