import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import type { Pokemon } from '../data/types'
import { cryUrl, eraImage } from './era'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))

test.each([
  [25, /red-blue\/transparent\/25\.png$/], [152, /crystal\/animated\/152\.gif$/], [252, /emerald\/252\.png$/],
  [387, /platinum\/387\.png$/], [494, /black-white\/animated\/494\.gif$/], [650, /x-y\/650\.png$/],
  [722, /home\/722\.png$/], [810, /home\/810\.png$/], [906, /home\/906\.png$/],
])('imagem da época do %i', (id, url) => expect(eraImage(dex[id - 1])).toMatch(url))

test('grito da época é o antigo até a geração 5, e o atual serve para todos', () => {
  expect(cryUrl(dex[648], 'epoca')).toMatch(/legacy\/649\.ogg$/)
  expect(cryUrl(dex[649], 'epoca')).toMatch(/latest\/650\.ogg$/)
  expect(cryUrl(dex[0], 'atual')).toMatch(/latest\/1\.ogg$/)
})
