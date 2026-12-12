import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import type { Pokemon } from '../data/types'
import { searchPokemon } from './search'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))
const ids = (q: Parameters<typeof searchPokemon>[1]) => searchPokemon(dex, q).map((p) => p.id)

test('ignora acentos, pontuação e símbolos', () => {
  expect(ids({ text: 'flabebe' })).toEqual([669])
  expect(ids({ text: ' MR MIME ' })).toContain(122)
  expect(ids({ text: 'nidoran f' })[0]).toBe(29)
  expect(ids({ text: 'nidoran♂' })).toEqual([32])
  expect(ids({ text: 'ho oh' })).toEqual([250])
  expect(ids({ text: 'farfetchd' })[0]).toBe(83)
})

test('número encontra pela posição na Pokédex', () => {
  expect(ids({ text: '25' })[0]).toBe(25)
  expect(ids({ text: '#0025' })).toEqual([25])
})

test('nome exato vem primeiro, depois os que começam com o texto', () => {
  const found = searchPokemon(dex, { text: 'mew' }).map((p) => p.name)
  expect(found.slice(0, 2)).toEqual(['Mew', 'Mewtwo'])
})

test('dois tipos exigem os dois', () => {
  const found = searchPokemon(dex, { types: ['ghost', 'steel'] })
  expect(found.map((p) => p.id)).toContain(1000)
  expect(found.every((p) => p.types.includes('ghost') && p.types.includes('steel'))).toBe(true)
})

test('filtros se somam e texto só de símbolos não filtra nada por engano', () => {
  expect(ids({ text: 'char', types: ['fire'], generation: 1 })).toEqual([4, 5, 6])
  expect(ids({ text: '---' })).toEqual([])
  expect(ids({})).toHaveLength(1025)
})
