import type { Pokemon } from '../../data/types'
import { normalizeName, searchPokemon } from '../../lib/search'
import { thumb } from '../../lib/thumb'
import { Combobox } from '../Combobox'

interface Props { dex: Pokemon[]; guessed: number[]; onGuess: (id: number) => void; autoFocus?: boolean }

export function GuessInput({ dex, guessed, onGuess, autoFocus }: Props) {
  const search = (text: string) => {
    const matches = searchPokemon(dex, { text })
    // Nome completo já tentado: não empurra a pessoa para outro parecido (Mew → Mewtwo).
    const exact = matches.find((p) => normalizeName(p.name) === normalizeName(text))
    if (exact && guessed.includes(exact.id)) return []
    return matches.filter((p) => !guessed.includes(p.id)).map((p) => ({ id: String(p.id), label: p.name, image: thumb(p.id) }))
  }
  return (
    <Combobox label="Seu palpite" button="Enviar" trigger="Dar palpite" autoFocus={autoFocus} onPick={(id) => onGuess(Number(id))} search={search}
      emptyNote={(text) => (searchPokemon(dex, { text }).length > 0 ? 'Você já tentou esse Pokémon' : 'Nenhum Pokémon com esse nome')} />
  )
}
