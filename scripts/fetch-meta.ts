import { readFile, writeFile } from 'node:fs/promises'
import type { Pokemon } from '../src/data/types'
import { fetchJson, fetchText } from './http'
import { namesFromScript, toMeta, type MetaSources } from './to-meta'

// Uso: npm run data:meta -- 2026-12
const month = process.argv[2] ?? '2026-11'
if (!/^\d{4}-\d{2}$/.test(month)) throw new Error(`Mês inválido: ${month}. Use o formato 2026-11.`)
const FORMAT = 'gen9championsvgc2026regmc'
const CUTOFF = 1760
const SHOWDOWN = 'https://play.pokemonshowdown.com/data'

const [chaos, pokedex, moves, items, forms] = await Promise.all([
  fetchJson<MetaSources['chaos']>(`https://www.smogon.com/stats/${month}/chaos/${FORMAT}-${CUTOFF}.json`),
  fetchJson<MetaSources['pokedex']>(`${SHOWDOWN}/pokedex.json`),
  fetchJson<MetaSources['moves']>(`${SHOWDOWN}/moves.json`),
  fetchText(`${SHOWDOWN}/items.js`),
  fetchJson<{ results: { name: string; url: string }[] }>('https://pokeapi.co/api/v2/pokemon?limit=3000'),
])
const dex = JSON.parse(await readFile('public/data/dex.json', 'utf8')) as Pokemon[]

const meta = toMeta({
  chaos, pokedex, moves, dex, month,
  items: namesFromScript(items),
  forms: Object.fromEntries(forms.results.map((f) => [f.name, Number(f.url.split('/').at(-2))])),
})
const json = JSON.stringify(meta)
await writeFile('public/data/meta-doubles.json', json)
console.log(`${meta.pokemon.length} Pokémon gravados, ${(json.length / 1e6).toFixed(2)} MB`)
