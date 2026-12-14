// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  await waitFor(() => expect(stickers(first.container)).toBe(1025), { timeout: 18000 })
  cleanup()
  const second = open('/pokedex')
  await screen.findByRole('link', { name: /Bulbasaur/ })
  expect(stickers(second.container)).toBe(1025)
}, 30000)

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

test('voltar à Pokédex cai na figurinha aberta, mesmo depois de usar as setas; pelo menu começa do topo', async () => {
  const user = userEvent.setup()
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  open('/pokedex?geracao=4')
  await user.click(await screen.findByRole('link', { name: /Luxray/ }))
  await user.click(await screen.findByRole('link', { name: 'Próximo: Budew' }))
  await screen.findByRole('heading', { level: 1, name: 'Budew' })
  await user.click(screen.getByRole('link', { name: 'Voltar à Pokédex' }))
  const sticker = await screen.findByRole('link', { name: /Luxray/ })
  await waitFor(() => expect(sticker).toHaveFocus())
  expect(scroll.mock.contexts).toContain(sticker)

  scroll.mockClear()
  await user.click(screen.getByRole('link', { name: 'Jogo' }))
  await user.click(await screen.findByRole('link', { name: 'Pokédex' }))
  await screen.findByRole('link', { name: /Bulbasaur/ })
  await new Promise((r) => setTimeout(r, 100))
  expect(scroll).not.toHaveBeenCalled()
}, 20000)
