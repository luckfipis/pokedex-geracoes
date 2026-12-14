import type { MetaMove, MetaPokemon, TypeName } from '../data/types'

export interface TeamSet {
  pokemon: MetaPokemon
  ability: string
  item: string
  nature: string
  points: string
  moves: MetaMove[]
}

const SEED_TERRAIN: Record<string, string> = {
  psychicseed: 'psychicsurge', grassyseed: 'grassysurge', electricseed: 'electricsurge', mistyseed: 'mistysurge',
}
/** Habilidades que transformam golpes do tipo Normal. */
const CONVERTS: Record<string, TypeName> = {
  aerilate: 'flying', pixilate: 'fairy', refrigerate: 'ice', galvanize: 'electric', dragonize: 'dragon',
}

const SOUND_MOVES = ['alluringvoice', 'boomburst', 'bugbuzz', 'chatter', 'clangingscales', 'disarmingvoice', 'echoedvoice', 'eeriespell',
  'hypervoice', 'overdrive', 'psychicnoise', 'relicsong', 'round', 'snarl', 'sparklingaria', 'torchsong', 'uproar']

export const moveType = (move: MetaMove, ability: string): TypeName =>
  (ability === 'liquidvoice' && SOUND_MOVES.includes(move.id) && 'water')
  || (move.type === 'normal' && move.id !== 'weatherball' && CONVERTS[ability]) || move.type

/** Os quatro golpes mais usados que combinam com o item; null se o item não serve a este Pokémon. */
export function pickMoves(pokemon: MetaPokemon, itemId: string): MetaMove[] | null {
  const needed = Math.min(4, pokemon.moves.length)
  // Item Choice prende no mesmo golpe e Assault Vest proíbe golpes de status.
  const attacksOnly = /^choice|^assaultvest$/.test(itemId) && pokemon.moves.length >= 4
  const moves = pokemon.moves.filter((m) => !attacksOnly || m.category !== 'Status').slice(0, needed)
  return moves.length === needed ? moves : null
}

type Option = { item: MetaPokemon['items'][number]; moves: MetaMove[] }

/** Distribui itens sem repetir, com a maior soma de uso possível. */
export function assignSets(team: MetaPokemon[]): TeamSet[] | null {
  const surges = new Set(team.flatMap((p) => p.abilities.slice(0, 1).map((a) => a.id)))
  const options = team.map((p): Option[] => p.items.flatMap((item) => {
    const terrain = SEED_TERRAIN[item.id]
    const moves = pickMoves(p, item.id)
    return moves && (!terrain || surges.has(terrain)) ? [{ item, moves }] : []
  }))
  // Quanto ainda dá para somar do Pokémon i em diante: permite cortar ramos sem chance.
  const ceiling = options.map(() => 0).concat(0)
  for (let i = options.length - 1; i >= 0; i--) ceiling[i] = ceiling[i + 1] + (options[i][0]?.item.use ?? 0)

  let best: Option[] | null = null
  let bestUse = -1
  const taken = new Set<string>()
  const current: Option[] = []
  const visit = (i: number, use: number) => {
    if (use + ceiling[i] <= bestUse) return
    if (i === options.length) { best = [...current]; bestUse = use; return }
    for (const option of options[i]) {
      if (taken.has(option.item.id)) continue
      taken.add(option.item.id)
      current.push(option)
      visit(i + 1, use + option.item.use)
      current.pop()
      taken.delete(option.item.id)
    }
  }
  visit(0, 0)
  const chosen = best as Option[] | null
  return chosen && team.map((pokemon, i) => ({
    pokemon,
    ability: pokemon.abilities[0].name,
    item: chosen[i].item.name,
    nature: pokemon.spreads[0].nature,
    points: pokemon.spreads[0].points,
    moves: chosen[i].moves,
  }))
}
