import type { Pokemon } from '../data/types'
import type { Mode } from './daily'
import { drawPokemon } from './deck'

/** No modo livre a partida acaba depois de tantos erros. */
export const FREE_CHANCES = 5

export interface FreeGameState { answerId: number; guesses: number[]; gaveUp: boolean }

const key = (mode: Mode) => `pokedex:livre:${mode}`

export const isOver = ({ answerId, guesses, gaveUp }: FreeGameState) =>
  gaveUp || guesses.includes(answerId) || guesses.length >= FREE_CHANCES

export const newFreeGame = (dex: Pokemon[], mode: Mode): FreeGameState =>
  ({ answerId: drawPokemon(dex, mode).id, guesses: [], gaveUp: false })

/** Sair da página e voltar continua a mesma partida: não troca o Pokémon nem devolve as chances. */
export function loadFreeGame(dex: Pokemon[], mode: Mode): FreeGameState {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key(mode)) ?? 'null') as FreeGameState | null
    const valid = saved && dex[saved.answerId - 1] && Array.isArray(saved.guesses) && saved.guesses.every((id) => dex[id - 1])
    if (valid && !isOver(saved)) return { answerId: saved.answerId, guesses: saved.guesses, gaveUp: false }
  } catch { /* salvo inválido ou armazenamento bloqueado: começa outra */ }
  return newFreeGame(dex, mode)
}

export function saveFreeGame(mode: Mode, game: FreeGameState): void {
  try { sessionStorage.setItem(key(mode), JSON.stringify(game)) } catch { /* vale só enquanto a página está aberta */ }
}
