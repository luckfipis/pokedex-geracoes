import type { Pokemon } from '../data/types'
import { seeded } from './daily'

/**
 * Enquanto há uma partida do modo Descrição sem acerto, a Pokédex fica bagunçada,
 * para ninguém achar a resposta nela. `path` é a partida que precisa ser vencida.
 */
export interface Scramble { seed: number; path: string }

const KEY = 'pokedex:embaralhada'

export function readScramble(): Scramble | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Scramble> | null
    return saved && Number.isInteger(saved.seed) && typeof saved.path === 'string' && saved.path.startsWith('/jogo/descricao')
      ? { seed: saved.seed!, path: saved.path } : null
  } catch {
    return null
  }
}

export function scrambleDex(path: string): void {
  // Continuar a mesma partida mantém a mesma bagunça.
  const seed = readScramble()?.seed ?? Math.floor(Math.random() * 1e9)
  try { localStorage.setItem(KEY, JSON.stringify({ seed, path })) } catch { /* sem armazenamento a Pokédex fica normal */ }
}

export function tidyDex(): void {
  try { localStorage.removeItem(KEY) } catch { /* nada guardado */ }
}

export function scrambledOrder(list: Pokemon[], seed: number): Pokemon[] {
  const random = seeded(seed)
  const order = [...list]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}
