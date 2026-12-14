import type { Pokemon } from '../data/types'
import type { Mode } from './daily'

const key = (mode: Mode) => `pokedex:baralho:${mode}`

function readDeck(mode: Mode, size: number): number[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key(mode)) ?? '[]')
    return Array.isArray(saved) && saved.every((i) => Number.isInteger(i) && i >= 0 && i < size) ? saved as number[] : []
  } catch {
    return []
  }
}

function shuffled(size: number): number[] {
  const deck = Array.from({ length: size }, (_, i) => i)
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

/** Tira um Pokémon da Pokédex embaralhada. Nenhum se repete até o baralho acabar ou a aba ser fechada. */
export function drawPokemon(list: Pokemon[], mode: Mode): Pokemon {
  const saved = readDeck(mode, list.length)
  const deck = saved.length > 0 ? saved : shuffled(list.length)
  const drawn = deck.pop()!
  try { sessionStorage.setItem(key(mode), JSON.stringify(deck)) } catch { /* sem armazenamento, embaralha de novo a cada vez */ }
  return list[drawn]
}
