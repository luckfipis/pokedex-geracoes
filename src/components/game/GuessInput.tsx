import type { Pokemon } from '../../data/types'
import { searchPokemon } from '../../lib/search'
import { Combobox } from '../Combobox'

export function GuessInput({ dex, guessed, onGuess }: { dex: Pokemon[]; guessed: number[]; onGuess: (id: number) => void }) {
  return (
    <Combobox label="Seu palpite" button="Enviar" onPick={(id) => onGuess(Number(id))}
      search={(text) => searchPokemon(dex, { text }).filter((p) => !guessed.includes(p.id)).map((p) => ({ id: String(p.id), label: p.name }))}
      emptyNote={(text) => (searchPokemon(dex, { text }).length > 0 ? 'Você já tentou esse Pokémon' : 'Nenhum Pokémon com esse nome')} />
  )
}
