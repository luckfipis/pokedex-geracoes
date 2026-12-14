import { TYPE_NAMES, type TypeName } from '../data/types'
import { effectiveness } from '../lib/typeChart'
import { TYPE_LABELS } from '../lib/typeTheme'
import { displayName } from './names'
import { affinity, typesHit } from './score'
import type { TeamSet } from './sets'

export interface Threat { type: TypeName; weak: number; resist: number }

const ROLES: Record<string, string> = {
  fakeout: 'travar um rival no primeiro turno',
  tailwind: 'dobrar a velocidade do time',
  trickroom: 'fazer os mais lentos agirem primeiro',
  icywind: 'reduzir a velocidade dos rivais',
  electroweb: 'reduzir a velocidade dos rivais',
  followme: 'atrair os golpes e proteger o parceiro',
  ragepowder: 'atrair os golpes e proteger o parceiro',
  helpinghand: 'fortalecer o golpe do parceiro',
}

const usageText = (usage: number) =>
  usage < 0.001 ? 'menos de 0,1%' : `${(usage * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

const multiplier = (type: TypeName, { pokemon }: TeamSet) => effectiveness(type, pokemon.types, pokemon.abilities[0].id)

/** Tipos que atingem dois ou mais membros com vantagem, do mais perigoso ao menos. */
export function findThreats(sets: TeamSet[]): Threat[] {
  return TYPE_NAMES
    .map((type) => ({
      type,
      weak: sets.filter((s) => multiplier(type, s) > 1).length,
      resist: sets.filter((s) => multiplier(type, s) < 1).length,
    }))
    .filter((t) => t.weak >= 2)
    .sort((a, b) => (b.weak - b.resist) - (a.weak - a.resist) || b.weak - a.weak)
}

/** Abaixo disso, dizer que andam juntos não ajuda ninguém. */
const MIN_PARTNER = 0.1

const listing = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

/** As frases saem dos mesmos números usados na nota. */
export function explain(sets: TeamSet[], threats: Threat[]): Record<string, string[]> {
  const hits = sets.map((s) => typesHit(s.moves, s.pokemon.abilities[0].id))
  return Object.fromEntries(sets.map((set, i) => {
    const { pokemon } = set
    const role = set.moves.find((m) => ROLES[m.id])
    const partner = sets
      .filter((s) => s !== set && pokemon.teammates[s.pokemon.key] >= MIN_PARTNER)
      .sort((a, b) => affinity(pokemon, b.pokemon) - affinity(pokemon, a.pokemon))[0]?.pokemon.key
    const onlyHere = hits[i].filter((t) => hits.every((other, j) => j === i || !other.includes(t)))
    const resisted = threats.find((t) => t.weak > t.resist && multiplier(t.type, set) < 1)
    return [pokemon.key, [
      role && `Usa ${role.name} para ${ROLES[role.id]}.`,
      partner && `${Math.round(pokemon.teammates[partner] * 100)}% dos times com ele também levam ${displayName(partner)}.`,
      onlyHere.length > 0 && `Só ele causa dano dobrado em ${listing.format(onlyHere.map((t) => TYPE_LABELS[t]))}.`,
      resisted && `Resiste a ${TYPE_LABELS[resisted.type]}, que ameaça ${resisted.weak} membros do time.`,
      `Está em ${usageText(pokemon.usage)} dos times do formato.`,
    ].filter((r): r is string => Boolean(r))]
  }))
}
