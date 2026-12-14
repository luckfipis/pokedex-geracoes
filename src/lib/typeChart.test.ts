import { expect, test } from 'vitest'
import { effectiveness, weaknesses } from './typeChart'

test.each([
  ['rock', ['fire', 'flying'], 4],
  ['ground', ['steel', 'flying'], 0],
  ['electric', ['water', 'flying'], 4],
  ['dragon', ['fairy'], 0],
  ['ghost', ['normal'], 0],
  ['fire', ['water', 'dragon'], 0.25],
  ['normal', ['water'], 1],
] as const)('%s contra %j vale %d', (attack, defender, expected) => {
  expect(effectiveness(attack, defender)).toBe(expected)
})

test('habilidades mudam a efetividade', () => {
  expect(effectiveness('ground', ['electric'], 'levitate')).toBe(0)
  expect(effectiveness('fire', ['grass'], 'thickfat')).toBe(1)
  expect(effectiveness('fire', ['grass'], 'dryskin')).toBe(2.5)
  expect(effectiveness('water', ['fire'], 'dryskin')).toBe(0)
})

test('lista fraquezas da maior para a menor', () => {
  expect(weaknesses(['fire', 'flying'])).toEqual([
    { type: 'rock', multiplier: 4 },
    { type: 'water', multiplier: 2 },
    { type: 'electric', multiplier: 2 },
  ])
})

test('habilidades defensivas do formato', () => {
  expect(effectiveness('ground', ['electric'], 'eelevate')).toBe(0)
  expect(effectiveness('ghost', ['psychic'], 'purifyingsalt')).toBe(1)
  expect(effectiveness('fire', ['grass'], 'waterbubble')).toBe(1)
})
