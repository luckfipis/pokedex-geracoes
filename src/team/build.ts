import type { MetaData, MetaPokemon } from '../data/types'
import { explain, findThreats, type Threat } from './explain'
import { canJoin, TEAM_SIZE, validateLocks } from './rules'
import { affinity, maxUsageOf, partsOf, profileOf, scoreTeam, totalOf, type ScoreParts } from './score'
import { assignSets, pickMoves, type TeamSet } from './sets'

export interface Team { sets: TeamSet[]; total: number; parts: ScoreParts; reasons: Record<string, string[]>; threats: Threat[] }

const BEAM = 40
const FINALISTS = 400
const OPTIONS = 3
const MIN_USAGE = 0.01

interface State { members: number[]; pairs: number; score: number }

/**
 * Busca em feixe: a cada vaga guarda só os melhores times parciais.
 * Itens e golpes definitivos entram no fim, quando os seis já são conhecidos.
 */
export function buildTeams(lockedKeys: string[], meta: MetaData): Team[] {
  const error = validateLocks(lockedKeys, meta)
  if (error) throw new Error(error)

  const locked = lockedKeys.map((key) => meta.pokemon.find((p) => p.key === key)!)
  const pool: MetaPokemon[] = [...locked, ...meta.pokemon.filter((p) => p.usage >= MIN_USAGE && !locked.includes(p))]
  const max = maxUsageOf(meta)
  const profiles = pool.map((p) => profileOf(p, pickMoves(p, '')!, max))
  const links = pool.map((a) => pool.map((b) => (a === b ? 0 : affinity(a, b))))

  const makeState = (members: number[], pairs: number): State => {
    const pairCount = (members.length * (members.length - 1)) / 2
    const parts = partsOf(members.map((m) => profiles[m]), pairs / Math.max(1, pairCount))
    return { members, pairs, score: totalOf(parts) }
  }
  const linkTo = (members: number[], candidate: number) => members.reduce((sum, m) => sum + links[m][candidate], 0)

  const start = locked.map((_, i) => i)
  let beam: State[] = [{ members: start, pairs: start.reduce((sum, m) => sum + linkTo(start.slice(0, m), m), 0), score: 0 }]
  for (let size = locked.length; size < TEAM_SIZE; size++) {
    const next = new Map<string, State>()
    for (const state of beam) {
      const team = state.members.map((m) => pool[m])
      for (let c = locked.length; c < pool.length; c++) {
        if (!canJoin(team, pool[c])) continue
        const members = [...state.members, c]
        const id = [...members].sort((a, b) => a - b).join()
        if (!next.has(id)) next.set(id, makeState(members, state.pairs + linkTo(state.members, c)))
      }
    }
    beam = [...next.values()].sort((a, b) => b.score - a.score).slice(0, size === TEAM_SIZE - 1 ? FINALISTS : BEAM)
  }

  const finished = beam
    .flatMap(({ members }) => {
      const sets = assignSets(members.map((m) => pool[m]))
      return sets ? [{ sets, ...scoreTeam(sets, meta) }] : []
    })
    .sort((a, b) => b.total - a.total)

  // Com cinco fixos só existe uma vaga para variar.
  const minDifferent = Math.min(2, TEAM_SIZE - locked.length)
  const chosen: typeof finished = []
  for (const team of finished) {
    const different = chosen.every((other) =>
      team.sets.filter((s) => !other.sets.some((o) => o.pokemon === s.pokemon)).length >= minDifferent)
    if (different) chosen.push(team)
    if (chosen.length === OPTIONS) break
  }
  return chosen.map((team) => {
    const threats = findThreats(team.sets)
    return { ...team, threats, reasons: explain(team.sets, threats) }
  })
}
