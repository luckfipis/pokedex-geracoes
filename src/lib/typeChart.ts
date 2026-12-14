import { TYPE_NAMES, type TypeName } from '../data/types'

/** Por tipo de ataque: contra quais tipos é super eficaz, pouco eficaz ou nulo. */
const CHART: Record<TypeName, { strong: TypeName[]; weak: TypeName[]; none?: TypeName[] }> = {
  normal: { strong: [], weak: ['rock', 'steel'], none: ['ghost'] },
  fire: { strong: ['grass', 'ice', 'bug', 'steel'], weak: ['fire', 'water', 'rock', 'dragon'] },
  water: { strong: ['fire', 'ground', 'rock'], weak: ['water', 'grass', 'dragon'] },
  electric: { strong: ['water', 'flying'], weak: ['electric', 'grass', 'dragon'], none: ['ground'] },
  grass: { strong: ['water', 'ground', 'rock'], weak: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'] },
  ice: { strong: ['grass', 'ground', 'flying', 'dragon'], weak: ['fire', 'water', 'ice', 'steel'] },
  fighting: { strong: ['normal', 'ice', 'rock', 'dark', 'steel'], weak: ['poison', 'flying', 'psychic', 'bug', 'fairy'], none: ['ghost'] },
  poison: { strong: ['grass', 'fairy'], weak: ['poison', 'ground', 'rock', 'ghost'], none: ['steel'] },
  ground: { strong: ['fire', 'electric', 'poison', 'rock', 'steel'], weak: ['grass', 'bug'], none: ['flying'] },
  flying: { strong: ['grass', 'fighting', 'bug'], weak: ['electric', 'rock', 'steel'] },
  psychic: { strong: ['fighting', 'poison'], weak: ['psychic', 'steel'], none: ['dark'] },
  bug: { strong: ['grass', 'psychic', 'dark'], weak: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'] },
  rock: { strong: ['fire', 'ice', 'flying', 'bug'], weak: ['fighting', 'ground', 'steel'] },
  ghost: { strong: ['psychic', 'ghost'], weak: ['dark'], none: ['normal'] },
  dragon: { strong: ['dragon'], weak: ['steel'], none: ['fairy'] },
  dark: { strong: ['psychic', 'ghost'], weak: ['fighting', 'dark', 'fairy'] },
  steel: { strong: ['ice', 'rock', 'fairy'], weak: ['fire', 'water', 'electric', 'steel'] },
  fairy: { strong: ['fighting', 'dragon', 'dark'], weak: ['fire', 'poison', 'steel'] },
}

/** Multiplicadores por habilidade, com o id usado pelo Showdown. */
const ABILITIES: Record<string, Partial<Record<TypeName, number>>> = {
  levitate: { ground: 0 }, eelevate: { ground: 0 }, eartheater: { ground: 0 },
  flashfire: { fire: 0 }, wellbakedbody: { fire: 0 },
  waterabsorb: { water: 0 }, stormdrain: { water: 0 }, dryskin: { water: 0, fire: 1.25 },
  voltabsorb: { electric: 0 }, lightningrod: { electric: 0 }, motordrive: { electric: 0 },
  sapsipper: { grass: 0 },
  purifyingsalt: { ghost: 0.5 }, waterbubble: { fire: 0.5 },
  thickfat: { fire: 0.5, ice: 0.5 },
}

export function effectiveness(attack: TypeName, defender: readonly TypeName[], ability?: string): number {
  const { strong, weak, none } = CHART[attack]
  const byType = defender.reduce((total, type) => {
    if (none?.includes(type)) return 0
    if (strong.includes(type)) return total * 2
    if (weak.includes(type)) return total / 2
    return total
  }, 1)
  return byType * (ABILITIES[ability ?? '']?.[attack] ?? 1)
}

export function weaknesses(types: readonly TypeName[], ability?: string): { type: TypeName; multiplier: number }[] {
  return TYPE_NAMES.map((type) => ({ type, multiplier: effectiveness(type, types, ability) }))
    .filter((w) => w.multiplier > 1)
    .sort((a, b) => b.multiplier - a.multiplier)
}
