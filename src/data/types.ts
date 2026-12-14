export const TYPE_NAMES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
] as const
export type TypeName = (typeof TYPE_NAMES)[number]

export interface Stats { hp: number; atk: number; def: number; spa: number; spd: number; spe: number }

export interface Evolution { from: number; to: number; how: string }

export interface Pokemon {
  id: number
  slug: string
  name: string
  types: [TypeName] | [TypeName, TypeName]
  generation: number
  color: string
  heightM: number
  weightKg: number
  stage: 1 | 2 | 3
  stats: Stats
  abilities: { name: string; hidden: boolean }[]
  /** Linha evolutiva inteira, não só os passos deste Pokémon. */
  evolutions: Evolution[]
  descriptionEn: string
  image: string
}

export interface MetaMove { id: string; name: string; type: TypeName; category: 'Physical' | 'Special' | 'Status'; power: number; use: number }

/** Um Pokémon do formato competitivo. `use` e `teammates` vão de 0 a 1. */
export interface MetaPokemon {
  key: string
  dexId: number
  baseSpecies: string
  isMega: boolean
  types: TypeName[]
  stats: Stats
  image: string
  usage: number
  abilities: { id: string; name: string; use: number }[]
  items: { id: string; name: string; use: number }[]
  spreads: { nature: string; points: string; use: number }[]
  moves: MetaMove[]
  teammates: Record<string, number>
}

export interface MetaData { format: string; month: string; cutoff: number; battles: number; pokemon: MetaPokemon[] }
