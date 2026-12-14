import { expect, test } from 'vitest'
import type { Pokemon } from '../src/data/types'
import fixture from './fixtures/meta.json'
import { apiFormName, namesFromScript, toMeta, type MetaSources } from './to-meta'

const dex = [{ id: 373, image: 'salamence.png' }, { id: 876, image: 'indeedee.png' }, { id: 903, image: 'sneasler.png' }] as Pokemon[]
const itemIds = [...new Set(Object.values(fixture.chaos.data).flatMap((p) => Object.keys(p.Items)))]
const sources = {
  ...fixture, dex, month: '2026-11',
  items: Object.fromEntries(itemIds.map((id) => [id, id === 'salamencite' ? 'Salamencite' : `Item ${id}`])),
  forms: { 'salamence-mega': 10089, 'indeedee-female': 10186 },
} as unknown as MetaSources
const meta = toMeta(sources)
const find = (key: string) => meta.pokemon.find((p) => p.key === key)!

test('uso, parceiros e distribuições vêm da fonte, como frações', () => {
  expect(meta).toMatchObject({ month: '2026-11', cutoff: 1760, battles: 1063949, format: 'gen9championsvgc2026regmc' })
  const sneasler = find('Sneasler')
  expect(sneasler.usage).toBeCloseTo(0.494, 3)
  expect(sneasler.teammates['Kingambit']).toBeCloseTo(0.461, 2)
  expect(sneasler.spreads[0]).toMatchObject({ nature: 'Adamant', points: '2/32/0/0/0/32' })
  expect(sneasler.image).toBe('sneasler.png')
  expect(sneasler.moves[0].use).toBeLessThanOrEqual(1)
  expect(sneasler.abilities[0].name).toMatch(/^[A-Z]/)
})
test('Mega aponta para a espécie e só leva a própria pedra', () => {
  expect(find('Salamence-Mega')).toMatchObject({
    isMega: true, baseSpecies: 'Salamence', dexId: 373, types: ['dragon', 'flying'],
    items: [{ name: 'Salamencite' }], abilities: [{ name: 'Aerilate' }],
  })
  expect(find('Salamence-Mega').image).toMatch(/official-artwork\/10089\.png$/)
})
test('forma feminina conta como a mesma espécie', () => {
  expect(find('Indeedee-F')).toMatchObject({ baseSpecies: 'Indeedee', isMega: false, dexId: 876 })
  expect(find('Indeedee-F').image).toMatch(/10186/)
})
test('sem item não é um item', () => {
  const chaos = structuredClone(sources.chaos)
  chaos.data.Sneasler.Items.nothing = 1e9
  expect(toMeta({ ...sources, chaos }).pokemon.flatMap((p) => p.items.map((i) => i.id))).not.toContain('nothing')
})
test('limites por Pokémon e golpe vazio de fora', () => {
  for (const p of meta.pokemon) {
    expect(p.moves.length).toBeLessThanOrEqual(12)
    expect(p.items.length).toBeLessThanOrEqual(8)
    expect(p.spreads.length).toBeLessThanOrEqual(5)
    expect(Object.keys(p.teammates).length).toBeLessThanOrEqual(40)
    expect(p.moves.every((m) => m.id && m.name && m.type === m.type.toLowerCase())).toBe(true)
  }
})
test('nome desconhecido interrompe com a lista completa', () => {
  const broken = () => toMeta({ ...sources, items: {}, forms: {} })
  expect(broken).toThrow('item: salamencite')
  expect(broken).toThrow('imagem: Salamence-Mega')
})
test('nomes de itens saem do arquivo sem executá-lo', () => {
  expect(namesFromScript('exports.X = {abomasite:{name:"Abomasite",num:1},kingsrock:{name:"King\'s Rock",num:2}}')).toEqual({ abomasite: 'Abomasite', kingsrock: "King's Rock" })
})
test('nome da forma na PokéAPI', () => {
  const forms = { 'tauros-paldea-aqua-breed': 1, 'meowstic-female-mega': 2, 'salamence-mega': 3 }
  expect(apiFormName('Tauros-Paldea-Aqua', forms)).toBe('tauros-paldea-aqua-breed')
  expect(apiFormName('Meowstic-F-Mega', forms)).toBe('meowstic-female-mega')
  expect(apiFormName('Salamence-Mega', forms)).toBe('salamence-mega')
  expect(apiFormName('Nada-Mega', forms)).toBeUndefined()
})
