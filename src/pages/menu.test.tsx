// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

const requested: string[] = []
beforeEach(() => {
  requested.length = 0
  localStorage.clear()
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) => { requested.push(url); return new Response(readFileSync(`public${url}`, 'utf8')) })
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test.each([['Pokédex', 'Pokédex'], ['Jogo', 'Quem é esse Pokémon?'], ['Times', 'Monte seu time de duplas']])(
  'o site abre no menu e %s leva à página certa', async (link, heading) => {
    const user = userEvent.setup()
    open('/')
    expect(screen.getAllByRole('link')).toHaveLength(3)
    await user.click(screen.getByRole('link', { name: new RegExp(`^${link}`) }))
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })

test('o menu abre sem esperar os dados dos 1025 Pokémon', () => {
  open('/')
  expect(requested).toEqual([])
})

test('setas do teclado andam entre as opções', async () => {
  const user = userEvent.setup()
  open('/')
  const links = screen.getAllByRole('link')
  links[0].focus()
  await user.keyboard('{ArrowRight}')
  expect(links[1]).toHaveFocus()
  await user.keyboard('{ArrowLeft}{ArrowLeft}')
  expect(links[2]).toHaveFocus()
})

test('das outras páginas dá para voltar ao menu', async () => {
  const user = userEvent.setup()
  open('/times')
  await user.click(await screen.findByRole('link', { name: 'Menu' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Por onde começar?' })).toBeInTheDocument()
})

test('os aparelhos levam direto a cada região da lista', async () => {
  const user = userEvent.setup()
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  open('/pokedex')
  await user.click(await screen.findByRole('button', { name: 'Ir para Unova' }))
  expect(scroll).toHaveBeenCalled()
  expect(screen.getByRole('heading', { level: 2, name: 'Unova' })).toHaveFocus()
}, 20000)
