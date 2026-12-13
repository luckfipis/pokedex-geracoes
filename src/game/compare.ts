import type { Pokemon } from '../data/types'

export type Hint = 'certo' | 'parcial' | 'errado' | 'maior' | 'menor'
export const ATTRIBUTES = ['tipo1', 'tipo2', 'geracao', 'cor', 'estagio', 'altura', 'peso'] as const
export type Attribute = (typeof ATTRIBUTES)[number]

/** 'maior' quer dizer que a resposta é maior que o palpite. */
const order = (guess: number, answer: number): Hint => (guess === answer ? 'certo' : answer > guess ? 'maior' : 'menor')

function typeHint(guess: Pokemon, answer: Pokemon, slot: 0 | 1): Hint {
  const type = guess.types[slot]
  if (type === answer.types[slot]) return 'certo'
  return type && answer.types.includes(type) ? 'parcial' : 'errado'
}

export function compare(guess: Pokemon, answer: Pokemon): Record<Attribute, Hint> {
  return {
    tipo1: typeHint(guess, answer, 0),
    tipo2: typeHint(guess, answer, 1),
    geracao: order(guess.generation, answer.generation),
    cor: guess.color === answer.color ? 'certo' : 'errado',
    estagio: order(guess.stage, answer.stage),
    altura: order(guess.heightM, answer.heightM),
    peso: order(guess.weightKg, answer.weightKg),
  }
}
