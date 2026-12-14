import type { MetaData, MetaMove, MetaPokemon, Pokemon, Stats, TypeName } from '../src/data/types'

type Weights = Record<string, number>
interface Chaos {
  info: { metagame: string; cutoff: number; 'number of battles': number }
  data: Record<string, { usage: number; Abilities: Weights; Items: Weights; Spreads: Weights; Moves: Weights; Teammates: Weights }>
}
interface ShowdownPokemon {
  num: number; name: string; baseSpecies?: string; forme?: string; types: string[]; baseStats: Stats
  /** Formas só cosméticas não têm. */
  abilities?: Record<string, string>; requiredItem?: string
}
interface ShowdownMove { name: string; type: string; category: MetaMove['category']; basePower: number }
export interface MetaSources {
  chaos: Chaos
  pokedex: Record<string, ShowdownPokemon>
  moves: Record<string, ShowdownMove>
  /** id do item → nome */
  items: Record<string, string>
  /** nome na PokéAPI → id da imagem */
  forms: Record<string, number>
  dex: Pokemon[]
  month: string
}

const LIMITS = { moves: 12, items: 8, spreads: 5, teammates: 40 }
const ARTWORK = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

export const toId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
const round = (n: number) => Math.round(n * 10000) / 10000

/** Os arquivos .js do Showdown são lidos como texto: nada baixado é executado. */
export function namesFromScript(source: string): Record<string, string> {
  return Object.fromEntries([...source.matchAll(/\bname:"([^"]+)"/g)].map(([, name]) => [toId(name), name]))
}

export function apiFormName(key: string, forms: Record<string, number>): string | undefined {
  const name = key.toLowerCase().replace(/-f(?=-|$)/, '-female').replace(/-m(?=-|$)/, '-male')
  return [name, `${name}-breed`].find((n) => n in forms)
}

const top = (weights: Weights, total: number, limit: number) =>
  Object.entries(weights)
    .filter(([id, weight]) => id && id !== 'nothing' && weight > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, limit)
    .map(([id, weight]) => ({ id, use: round(weight / total) }))

export function toMeta({ chaos, pokedex, moves, items, forms, dex, month }: MetaSources): MetaData {
  const missing = new Set<string>()
  const abilityNames = Object.fromEntries(
    Object.values(pokedex).flatMap((p) => Object.values(p.abilities ?? {})).map((name) => [toId(name), name]))
  const imageOf = new Map(dex.map((p) => [p.id, p.image]))
  const named = (kind: string, names: Record<string, string>, list: { id: string; use: number }[]) =>
    list.map(({ id, use }) => {
      if (!names[id]) missing.add(`${kind}: ${id}`)
      return { id, name: names[id], use }
    })

  const pokemon = Object.entries(chaos.data).flatMap(([key, raw]): MetaPokemon[] => {
    const species = pokedex[toId(key)]
    const base = species && imageOf.get(species.num)
    if (!base) { missing.add(`Pokémon: ${key}`); return [] }
    const form = species.forme ? apiFormName(key, forms) : undefined
    if (species.forme && !form) missing.add(`imagem: ${key}`)

    // Cada partida soma uma habilidade, então esta é a contagem ponderada do Pokémon.
    const total = Object.values(raw.Abilities).reduce((a, b) => a + b, 0)
    if (total <= 0) return [] // só aparece em partidas abaixo do corte
    const isMega = /\bMega\b/.test(species.forme ?? '')
    const heldItems = isMega && species.requiredItem
      ? Object.fromEntries(Object.entries(raw.Items).filter(([id]) => id === toId(species.requiredItem!)))
      : raw.Items

    return [{
      key,
      dexId: species.num,
      baseSpecies: species.baseSpecies ?? species.name,
      isMega,
      types: species.types.map((t) => t.toLowerCase() as TypeName),
      stats: species.baseStats,
      image: form ? `${ARTWORK}/${forms[form]}.png` : base,
      usage: round(raw.usage),
      abilities: named('habilidade', abilityNames, top(raw.Abilities, total, 3)),
      items: named('item', items, top(heldItems, total, LIMITS.items)),
      spreads: top(raw.Spreads, total, LIMITS.spreads).map(({ id, use }) => {
        const [nature, points] = id.split(':')
        return { nature, points, use }
      }),
      moves: top(raw.Moves, total, LIMITS.moves).flatMap(({ id, use }) => {
        const move = moves[id]
        if (!move) { missing.add(`golpe: ${id}`); return [] }
        return [{ id, name: move.name, type: move.type.toLowerCase() as TypeName, category: move.category, power: move.basePower, use }]
      }),
      teammates: Object.fromEntries(top(raw.Teammates, total, LIMITS.teammates).map(({ id, use }) => [id, use])),
    }]
  })
  if (missing.size) throw new Error(`Nomes desconhecidos:\n${[...missing].join('\n')}`)

  return {
    format: chaos.info.metagame,
    month,
    cutoff: chaos.info.cutoff,
    battles: chaos.info['number of battles'],
    pokemon: pokemon.sort((a, b) => b.usage - a.usage || (a.key < b.key ? -1 : 1)),
  }
}
