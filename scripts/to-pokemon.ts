import type { Evolution, Pokemon, TypeName } from '../src/data/types'
import { evolutionText, titleCase, type EvolutionDetail } from './evolution-text'

interface Named { name: string; url: string }
interface RawPokemon {
  id: number
  height: number
  weight: number
  types: { slot: number; type: Named }[]
  stats: { base_stat: number; stat: Named }[]
  abilities: { ability: Named; is_hidden: boolean; slot: number }[]
  sprites: { other: { 'official-artwork': { front_default: string | null } } }
}
interface RawSpecies {
  id: number
  name: string
  color: Named
  generation: Named
  names: { name: string; language: Named }[]
  flavor_text_entries: { flavor_text: string; language: Named }[]
}
interface ChainLink { species: Named; evolution_details: EvolutionDetail[]; evolves_to: ChainLink[] }

const idFromUrl = (url: string) => Number(url.match(/\/(\d+)\/$/)![1])

/** Percorre a cadeia. Ligações sem método (Phione e Manaphy) não são evoluções. */
function walkChain(root: ChainLink) {
  const evolutions: Evolution[] = []
  const stages = new Map<number, number>([[idFromUrl(root.species.url), 1]])
  const visit = (link: ChainLink, stage: number) => {
    const from = idFromUrl(link.species.url)
    for (const next of link.evolves_to) {
      const to = idFromUrl(next.species.url)
      const detail = next.evolution_details.find((d) => d.is_default) ?? next.evolution_details.at(-1)
      if (detail) evolutions.push({ from, to, how: evolutionText(detail) })
      stages.set(to, detail ? stage + 1 : 1)
      visit(next, detail ? stage + 1 : 1)
    }
  }
  visit(root, 1)
  return { evolutions, stages }
}

function cleanText(text: string): string {
  return text.replace(/­[\s\f]*/g, '').replace(/[\s\f]+/g, ' ').trim()
}

export function toPokemon(pokemon: unknown, species: unknown, chain: unknown): Pokemon {
  const p = pokemon as RawPokemon
  const s = species as RawSpecies
  const { evolutions, stages } = walkChain((chain as { chain: ChainLink }).chain)
  const stat = (name: string) => p.stats.find((x) => x.stat.name === name)!.base_stat
  const english = s.flavor_text_entries.filter((f) => f.language.name === 'en')
  const image = p.sprites.other['official-artwork'].front_default
  if (english.length === 0) throw new Error(`${s.name}: sem descrição`)
  if (!image) throw new Error(`${s.name}: sem imagem`)
  return {
    id: s.id,
    slug: s.name,
    name: s.names.find((n) => n.language.name === 'en')!.name,
    types: [...p.types].sort((a, b) => a.slot - b.slot).map((t) => t.type.name as TypeName) as Pokemon['types'],
    generation: idFromUrl(s.generation.url),
    color: s.color.name,
    heightM: p.height / 10,
    weightKg: p.weight / 10,
    stage: stages.get(s.id) as 1 | 2 | 3,
    stats: {
      hp: stat('hp'), atk: stat('attack'), def: stat('defense'),
      spa: stat('special-attack'), spd: stat('special-defense'), spe: stat('speed'),
    },
    abilities: [...p.abilities].sort((a, b) => a.slot - b.slot)
      .map((a) => ({ name: titleCase(a.ability.name), hidden: a.is_hidden })),
    evolutions,
    descriptionEn: cleanText(english.at(-1)!.flavor_text),
    image,
  }
}
