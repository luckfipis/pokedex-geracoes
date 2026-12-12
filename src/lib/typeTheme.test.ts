import { expect, test } from 'vitest'
import { TYPE_NAMES } from '../data/types'
import { REGIONS } from './regions'
import { contrast, readableOn, TYPE_COLORS } from './typeTheme'

test('contraste segue a fórmula da WCAG', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
})

test.each([...TYPE_NAMES])('texto sobre a cor do tipo %s é legível', (type) => {
  expect(contrast(TYPE_COLORS[type], readableOn(TYPE_COLORS[type]))).toBeGreaterThanOrEqual(4.5)
})

test.each(REGIONS)('texto sobre a cor de $name é legível', ({ color }) => {
  expect(contrast(color, readableOn(color))).toBeGreaterThanOrEqual(4.5)
})
