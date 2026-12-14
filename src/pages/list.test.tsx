// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

beforeEach(() => {
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const stickers = (root: HTMLElement) => root.querySelectorAll('a.sticker').length

test('a lista abre com Kanto e completa as outras regiões em seguida; na volta já vem inteira', async () => {
  const first = open('/pokedex')
  await screen.findByRole('link', { name: /Bulbasaur/ })
  expect(stickers(first.container)).toBeLessThan(1025)
  expect(screen.getByRole('heading', { level: 2, name: 'Paldea' })).toBeInTheDocument()
  await waitFor(() => expect(stickers(first.container)).toBe(1025), { timeout: 8000 })
  cleanup()
  const second = open('/pokedex')
  await screen.findByRole('link', { name: /Bulbasaur/ })
  expect(stickers(second.container)).toBe(1025)
}, 20000)

test('figurinha usa a miniatura e, se ela falhar, a imagem original', async () => {
  open('/pokedex?q=gengar')
  const img = (await screen.findByRole('link', { name: /Gengar/ })).querySelector('img')!
  expect(img.getAttribute('src')).toBe('/thumbs/94.webp')
  fireEvent.error(img)
  expect(img.getAttribute('src')).toMatch(/official-artwork\/94\.png$/)
})

test('há miniatura para os 1025', () => {
  expect(Array.from({ length: 1025 }, (_, i) => i + 1).filter((id) => !existsSync(`public/thumbs/${id}.webp`))).toEqual([])
})
