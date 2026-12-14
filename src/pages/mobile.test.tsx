// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('max-width'), addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(
    url.includes('meta-doubles') ? 'scripts/fixtures/meta-2026-11.json' : `public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test('barra de abas leva às quatro partes', async () => {
  open('/pokedex')
  const bar = within(await screen.findByRole('navigation', { name: 'Principal' }))
  expect(bar.getAllByRole('link').map((l) => l.textContent)).toEqual(['Menu', 'Pokédex', 'Jogo', 'Times'])
  expect(bar.getByRole('link', { name: 'Pokédex' })).toHaveAttribute('aria-current', 'page')
})

test('a Pokédex mostra uma região por vez, e a busca procura em todas', async () => {
  const user = userEvent.setup()
  open('/pokedex')
  expect(await screen.findByRole('link', { name: /Bulbasaur/ })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Chikorita/ })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Johto' }))
  expect(await screen.findByRole('link', { name: /Chikorita/ })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Bulbasaur/ })).not.toBeInTheDocument()
  await user.type(screen.getByRole('searchbox'), 'pikachu')
  expect(await screen.findByRole('link', { name: /Pikachu/ })).toBeInTheDocument()
}, 20000)

test('filtro de tipo abre em uma folha e mostra quantos achou', async () => {
  const user = userEvent.setup()
  open('/pokedex')
  await user.click(await screen.findByRole('button', { name: 'Filtrar por tipo' }))
  const sheet = within(screen.getByRole('dialog', { name: 'Filtrar por tipo' }))
  await user.click(sheet.getByRole('button', { name: 'Fogo' }))
  await user.click(await sheet.findByRole('button', { name: /^Ver \d+ Pokémon$/ }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(await screen.findByRole('link', { name: /Cyndaquil/ })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Bulbasaur/ })).not.toBeInTheDocument()
}, 20000)

test('voltar da ficha cai no mesmo Pokémon da lista', async () => {
  const user = userEvent.setup()
  open('/pokedex?geracao=4')
  await user.click(await screen.findByRole('link', { name: /Luxray/ }))
  await user.click(await screen.findByRole('link', { name: 'Voltar à Pokédex' }))
  await waitFor(() => expect(screen.getByRole('link', { name: /Luxray/ })).toHaveFocus())
}, 20000)

test('a ficha vira abas', async () => {
  const user = userEvent.setup()
  open('/pokemon/charizard')
  const tabs = within(await screen.findByRole('tablist'))
  expect(tabs.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Atributos', 'Fraquezas', 'Ficha', 'Evolução'])
  expect(screen.getByRole('tabpanel', { name: 'Atributos' })).toHaveTextContent('534')
  expect(screen.queryByText('Nível 36')).not.toBeInTheDocument()
  await user.click(tabs.getByRole('tab', { name: 'Evolução' }))
  expect(screen.getByRole('tabpanel', { name: 'Evolução' })).toHaveTextContent('Nível 36')
  await user.keyboard('{ArrowLeft}')
  expect(tabs.getByRole('tab', { name: 'Ficha' })).toHaveFocus()
  expect(screen.getByRole('tabpanel', { name: 'Ficha' })).toHaveTextContent('Solar Power')
})

test('no jogo, o palpite abre em tela cheia', async () => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  open('/jogo/classico?livre=1')
  await user.click(await screen.findByRole('button', { name: 'Dar palpite' }))
  const sheet = within(screen.getByRole('dialog', { name: 'Seu palpite' }))
  await user.type(sheet.getByRole('searchbox'), 'geng')
  await user.click(sheet.getByRole('button', { name: 'Gengar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(within(screen.getByRole('list', { name: 'Palpites' })).getByRole('listitem', { name: 'Gengar' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Dar palpite' }))
  await user.type(screen.getByRole('searchbox'), 'bulba{Enter}')
  expect(await screen.findByRole('heading', { name: 'É Bulbasaur!' })).toBeInTheDocument()
})

test('nos times, adicionar também abre em tela cheia', async () => {
  const user = userEvent.setup()
  open('/times')
  await user.click(await screen.findByRole('button', { name: 'Adicionar Pokémon' }))
  await user.type(screen.getByRole('searchbox'), 'torkoal{Enter}')
  expect(screen.getByRole('button', { name: 'Tirar Torkoal' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Montar time' }))
  expect(within(screen.getByRole('list', { name: 'Time montado' })).getAllByRole('article')).toHaveLength(6)
})

test('arrastar a ficha para o lado troca de Pokémon, e rolar para baixo não', async () => {
  const { container } = open('/pokemon/charmeleon')
  await screen.findByRole('heading', { level: 1, name: 'Charmeleon' })
  const drag = (x: number, y: number) => {
    const hero = container.querySelector('.sheet-hero')!
    fireEvent.touchStart(hero, { touches: [{ clientX: 200, clientY: 200 }] })
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 200 + x, clientY: 200 + y }] })
  }
  drag(-80, 200)
  expect(screen.getByRole('heading', { level: 1, name: 'Charmeleon' })).toBeInTheDocument()
  drag(-120, 10)
  expect(await screen.findByRole('heading', { level: 1, name: 'Charizard' })).toBeInTheDocument()
  drag(120, 10)
  expect(await screen.findByRole('heading', { level: 1, name: 'Charmeleon' })).toBeInTheDocument()
})
