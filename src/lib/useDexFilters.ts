import { useDeferredValue, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { TYPE_NAMES, type Pokemon, type TypeName } from '../data/types'
import { searchPokemon } from './search'

/** Os filtros vivem no endereço, então sobrevivem ao voltar e podem ser compartilhados. */
export function useDexFilters(dex: Pokemon[]) {
  const [params, setParams] = useSearchParams()
  const text = params.get('q') ?? ''
  const types = params.getAll('tipo').filter((t): t is TypeName => (TYPE_NAMES as readonly string[]).includes(t))
  const generation = Number(params.get('geracao')) || undefined

  const update = (change: (next: URLSearchParams) => void) =>
    setParams((current) => { const next = new URLSearchParams(current); change(next); return next }, { replace: true })

  const toggleType = (type: TypeName) => update((next) => {
    // Nenhum Pokémon tem três tipos: o terceiro escolhido substitui o mais antigo.
    const chosen = types.includes(type) ? types.filter((t) => t !== type) : [...types, type].slice(-2)
    next.delete('tipo')
    chosen.forEach((t) => next.append('tipo', t))
  })

  const query = useDeferredValue(params)
  const found = useMemo(() => searchPokemon(dex, {
    text: query.get('q') ?? '',
    types: query.getAll('tipo') as TypeName[],
    generation: Number(query.get('geracao')) || undefined,
  }), [dex, query])

  return {
    text, types, generation, found, update, toggleType,
    filtering: Boolean(text || types.length || generation),
    clear: () => setParams({}, { replace: true }),
  }
}
