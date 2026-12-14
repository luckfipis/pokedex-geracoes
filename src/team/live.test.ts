import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import type { MetaData } from '../data/types'
import { buildTeams } from './build'

// Os dados que o site usa agora. Os outros testes usam uma cópia fixa de novembro de 2026.
const meta: MetaData = JSON.parse(readFileSync('public/data/meta-doubles.json', 'utf8'))
const popular = meta.pokemon.slice(0, 25).map((p) => p.key)

test('dados do mês estão completos', () => {
  expect(meta.month).toMatch(/^\d{4}-\d{2}$/)
  expect(meta.battles).toBeGreaterThan(10_000)
  expect(meta.pokemon.filter((p) => p.usage >= 0.01).length).toBeGreaterThanOrEqual(30)
  for (const p of meta.pokemon) {
    expect(p.abilities.length, p.key).toBeGreaterThan(0)
    expect(p.spreads.length, p.key).toBeGreaterThan(0)
    expect(p.image, p.key).toMatch(/^https:.+\.png$/)
  }
})

test.each([[[]], ...popular.map((key) => [[key]])])('times legais com %j', (locks) => {
  const teams = buildTeams(locks, meta)
  expect(teams.length).toBeGreaterThanOrEqual(1)
  for (const { sets } of teams) {
    expect(new Set(sets.map((s) => s.pokemon.baseSpecies)).size).toBe(6)
    expect(new Set(sets.map((s) => s.item)).size).toBe(6)
    expect(sets.filter((s) => s.pokemon.isMega).length).toBeLessThanOrEqual(2)
    expect(sets.map((s) => s.pokemon.key)).toEqual(expect.arrayContaining(locks))
  }
})
