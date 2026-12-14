import { TYPE_NAMES, type MetaData, type MetaMove, type MetaPokemon, type TypeName } from '../data/types'
import { effectiveness } from '../lib/typeChart'
import { moveType, type TeamSet } from './sets'

/** Parcelas da nota, cada uma de 0 a 1. */
export interface ScoreParts { usage: number; synergy: number; coverage: number; defense: number; roles: number }
export const WEIGHTS: ScoreParts = { usage: 0.3, synergy: 0.35, coverage: 0.15, defense: 0.1, roles: 0.1 }

export const SPEED_MOVES = ['tailwind', 'trickroom', 'icywind', 'electroweb']
export const SUPPORT_MOVES = ['followme', 'ragepowder', 'helpinghand']
const PROTECT_MOVES = ['protect', 'detect', 'spikyshield', 'banefulbunker', 'kingsshield', 'silktrap', 'burningbulwark']

const MAX_LIFT = 3

/** Quantas vezes mais que o normal os dois andam juntos, limitado a 3× e trazido para 0 a 1. */
export function affinity(a: MetaPokemon, b: MetaPokemon): number {
  const lift = (from: MetaPokemon, to: MetaPokemon) => (to.usage > 0 ? (from.teammates[to.key] ?? 0) / to.usage : 0)
  return Math.min(MAX_LIFT, (lift(a, b) + lift(b, a)) / 2) / MAX_LIFT
}

/** O que cada membro acrescenta ao time, calculado uma vez para a busca ser rápida. */
export interface Profile {
  usage: number
  hits: boolean[]
  /** Por tipo de ataque: 1 se é fraco, -1 se resiste. */
  defense: number[]
  fakeOut: boolean
  speed: boolean
  support: boolean
  protect: boolean
}

/** Dano fixo, metade da vida, contragolpe ou nocaute direto: o tipo não dobra nada. */
const FIXED_DAMAGE = ['comeuppance', 'counter', 'dragonrage', 'endeavor', 'finalgambit', 'fissure', 'guillotine', 'horndrill', 'metalburst',
  'mirrorcoat', 'naturesmadness', 'nightshade', 'ruination', 'seismictoss', 'sheercold', 'sonicboom', 'superfang']

export function attackMultiplier(move: MetaMove, ability: string, target: TypeName): number {
  if (move.category === 'Status' || FIXED_DAMAGE.includes(move.id)) return 0
  if (move.id === 'freezedry' && target === 'water') return 2
  const type = moveType(move, ability)
  const second = move.id === 'flyingpress' ? effectiveness('flying', [target]) : 1
  return effectiveness(type, [target]) * second
}

export const typesHit = (moves: MetaMove[], ability: string): TypeName[] =>
  TYPE_NAMES.filter((target) => moves.some((m) => attackMultiplier(m, ability, target) >= 2))

export function profileOf(pokemon: MetaPokemon, moves: MetaMove[], maxUsage: number): Profile {
  const ability = pokemon.abilities[0].id
  const hit = typesHit(moves, ability)
  const has = (ids: string[]) => moves.some((m) => ids.includes(m.id))
  return {
    usage: Math.sqrt(pokemon.usage / maxUsage),
    hits: TYPE_NAMES.map((t) => hit.includes(t)),
    defense: TYPE_NAMES.map((t) => {
      const multiplier = effectiveness(t, pokemon.types, ability)
      return multiplier > 1 ? 1 : multiplier < 1 ? -1 : 0
    }),
    fakeOut: has(['fakeout']), speed: has(SPEED_MOVES), support: has(SUPPORT_MOVES), protect: has(PROTECT_MOVES),
  }
}

/** `synergy` é a média da afinidade entre os pares. */
export function partsOf(team: Profile[], synergy: number): ScoreParts {
  let covered = 0
  let exposed = 0
  TYPE_NAMES.forEach((_, t) => {
    if (team.some((p) => p.hits[t])) covered++
    if (team.reduce((sum, p) => sum + p.defense[t], 0) >= 2) exposed++
  })
  const roles = [
    team.some((p) => p.fakeOut), team.some((p) => p.speed), team.some((p) => p.support),
    team.filter((p) => p.protect).length >= 2,
  ]
  return {
    usage: team.reduce((sum, p) => sum + p.usage, 0) / team.length,
    synergy,
    coverage: covered / TYPE_NAMES.length,
    defense: 1 - exposed / TYPE_NAMES.length,
    roles: roles.filter(Boolean).length / roles.length,
  }
}

export const totalOf = (parts: ScoreParts) =>
  (Object.keys(WEIGHTS) as (keyof ScoreParts)[]).reduce((sum, k) => sum + WEIGHTS[k] * parts[k], 0)

export const maxUsageOf = (meta: MetaData) => Math.max(...meta.pokemon.map((p) => p.usage))

export function scoreTeam(sets: TeamSet[], meta: MetaData): { total: number; parts: ScoreParts } {
  const max = maxUsageOf(meta)
  const pairs = sets.flatMap((a, i) => sets.slice(i + 1).map((b) => affinity(a.pokemon, b.pokemon)))
  const synergy = pairs.reduce((x, y) => x + y, 0) / Math.max(1, pairs.length)
  const parts = partsOf(sets.map((s) => profileOf(s.pokemon, s.moves, max)), synergy)
  return { total: totalOf(parts), parts }
}
