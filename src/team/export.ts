import type { Team } from './build'
import type { TeamSet } from './sets'

const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe']

function exportSet({ pokemon, ability, item, nature, points, moves }: TeamSet): string {
  // Fora da batalha a Mega ainda é a espécie comum segurando a pedra, com outra habilidade.
  const species = pokemon.key === 'Floette-Mega' ? 'Floette-Eternal' : pokemon.key.replace(/-Mega(-[A-Z])?$/, '')
  const spent = points.split('/').flatMap((n, i) => (n === '0' ? [] : [`${n} ${STATS[i]}`]))
  return [
    `${species} @ ${item}`,
    !pokemon.isMega && `Ability: ${ability}`,
    'Level: 50',
    spent.length > 0 && `EVs: ${spent.join(' / ')}`,
    `${nature} Nature`,
    ...moves.map((m) => `- ${m.name}`),
  ].filter(Boolean).join('\n')
}

export const exportTeam = (team: Pick<Team, 'sets'>): string => team.sets.map(exportSet).join('\n\n')
