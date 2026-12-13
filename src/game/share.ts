import type { Pokemon } from '../data/types'
import { ATTRIBUTES, compare, type Hint } from './compare'
import type { Mode } from './daily'
import type { Progress } from './storage'

export const MODE_LABELS: Record<Mode, string> = { classico: 'Clássico', silhueta: 'Silhueta', descricao: 'Descrição' }
const SQUARES: Record<Hint, string> = { certo: '🟩', parcial: '🟨', errado: '🟥', maior: '🔼', menor: '🔽' }

export function shareText(mode: Mode, p: Progress, list: Pokemon[], answer: Pokemon): string {
  const guesses = p.guesses.map((id) => list[id - 1])
  const board = mode === 'classico'
    ? guesses.map((g) => { const hints = compare(g, answer); return ATTRIBUTES.map((a) => SQUARES[hints[a]]).join('') }).join('\n')
    : guesses.map((g) => (g.id === answer.id ? '🟩' : '🟥')).join('')
  const tries = guesses.length === 1 ? '1 palpite' : `${guesses.length} palpites`
  return `Pokémon do dia ${p.day.split('-').reverse().join('/')}, modo ${MODE_LABELS[mode]}\nAcertei em ${tries}\n${board}`
}
