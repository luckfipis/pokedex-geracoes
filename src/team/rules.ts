import type { MetaData, MetaPokemon } from '../data/types'

export type LockError = 'fora-do-formato' | 'especie-repetida' | 'muitas-megas' | 'limite-de-5'

export const TEAM_SIZE = 6
export const MAX_MEGAS = 2

export function validateLocks(keys: string[], meta: MetaData): LockError | null {
  if (keys.length > TEAM_SIZE - 1) return 'limite-de-5'
  const chosen = keys.map((key) => meta.pokemon.find((p) => p.key === key))
  if (!chosen.every((p): p is MetaPokemon => p !== undefined)) return 'fora-do-formato'
  if (new Set(chosen.map((p) => p.baseSpecies)).size < chosen.length) return 'especie-repetida'
  if (chosen.filter((p) => p.isMega).length > MAX_MEGAS) return 'muitas-megas'
  return null
}

export const canJoin = (team: MetaPokemon[], candidate: MetaPokemon) =>
  team.every((p) => p.baseSpecies !== candidate.baseSpecies)
  && (!candidate.isMega || team.filter((p) => p.isMega).length < MAX_MEGAS)
