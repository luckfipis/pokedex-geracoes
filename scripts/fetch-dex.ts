import { mkdir, writeFile } from 'node:fs/promises'
import { fetchJson, mapLimit } from './http'
import { toPokemon } from './to-pokemon'

const API = 'https://pokeapi.co/api/v2'
const TOTAL = 1025

const dex = await mapLimit(Array.from({ length: TOTAL }, (_, i) => i + 1), 8, async (id) => {
  const [pokemon, species] = await Promise.all([
    fetchJson(`${API}/pokemon/${id}`),
    fetchJson<{ evolution_chain: { url: string } }>(`${API}/pokemon-species/${id}`),
  ])
  return toPokemon(pokemon, species, await fetchJson(species.evolution_chain.url))
})

dex.forEach((p, i) => {
  if (p.id !== i + 1 || !p.stage || !p.name) throw new Error(`Dados incompletos no Pokémon ${i + 1}`)
})

await mkdir('public/data', { recursive: true })
await writeFile('public/data/dex.json', JSON.stringify(dex))
console.log(`${dex.length} Pokémon gravados`)
