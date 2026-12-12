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
