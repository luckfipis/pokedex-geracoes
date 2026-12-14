import { readFile, writeFile } from 'node:fs/promises'
import type { Pokemon } from '../src/data/types'
import { fetchJson, fetchText } from './http'
import { namesFromScript, toMeta, type MetaSources } from './to-meta'

// Uso: npm run data:meta, para o mês passado, ou npm run data:meta -- 2026-12
const now = new Date()
const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1)
const month = process.argv[2] ?? `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`
if (!/^\d{4}-\d{2}$/.test(month)) throw new Error(`Mês inválido: ${month}. Use o formato 2026-11.`)
const FORMAT = 'gen9championsvgc2026regmc'
const CUTOFF = 1760
/** Estes endereços mudam com o tempo; o arquivo do Smogon de um mês, não. */
const FRESH = { fresh: true }
const SHOWDOWN = 'https://play.pokemonshowdown.com/data'

const [chaos, pokedex, moves, items, forms] = await Promise.all([
  fetchJson<MetaSources['chaos']>(`https://www.smogon.com/stats/${month}/chaos/${FORMAT}-${CUTOFF}.json`),
  fetchJson<MetaSources['pokedex']>(`${SHOWDOWN}/pokedex.json`, FRESH),
  fetchJson<MetaSources['moves']>(`${SHOWDOWN}/moves.json`, FRESH),
  fetchText(`${SHOWDOWN}/items.js`, FRESH),
  fetchJson<{ results: { name: string; url: string }[] }>('https://pokeapi.co/api/v2/pokemon?limit=3000', FRESH),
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
