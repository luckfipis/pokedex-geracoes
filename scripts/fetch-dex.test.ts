import { expect, test } from 'vitest'
import charizard from './fixtures/charizard.json'
import eevee from './fixtures/eevee.json'
import { toPokemon } from './to-pokemon'

const toCharizard = () => toPokemon(charizard.pokemon, charizard.species, charizard.chain)
const toEevee = () => toPokemon(eevee.pokemon, eevee.species, eevee.chain)

test('converte os dados básicos', () => {
  expect(toCharizard()).toMatchObject({
    id: 6, slug: 'charizard', name: 'Charizard', types: ['fire', 'flying'],
    generation: 1, stage: 3, heightM: 1.7, weightKg: 90.5, color: 'red',
    stats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 },
    abilities: [{ name: 'Blaze', hidden: false }, { name: 'Solar Power', hidden: true }],
  })
})

test('descrição vem sem quebras de linha nem hífens invisíveis', () => {
  const text = toCharizard().descriptionEn
  expect(text.length).toBeGreaterThan(20)
  expect(text).not.toMatch(/[\n\f\r­]/)
})

test('linha evolutiva traz o nível em português', () => {
  expect(toCharizard().evolutions).toEqual([
    { from: 4, to: 5, how: 'Nível 16' },
    { from: 5, to: 6, how: 'Nível 36' },
  ])
})

test('evolução ramificada usa o método atual de cada ramo', () => {
  const evolutions = toEevee().evolutions
  expect(evolutions).toHaveLength(8)
  const how = Object.fromEntries(evolutions.map((e) => [e.to, e.how]))
  expect(how[134]).toBe('Pedra da Água')
  expect(how[470]).toBe('Pedra da Folha')
  expect(how[196]).toBe('Amizade alta, de dia')
  expect(how[700]).toBe('Amizade alta, sabendo um golpe do tipo Fada')
})
