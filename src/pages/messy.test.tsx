// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'
import type { Pokemon } from '../data/types'
import { dailyPokemon, dayKey } from '../game/daily'
import { scrambledOrder } from '../game/scramble'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.spyOn(Math, 'random').mockReturnValue(0) // a resposta do modo livre é Bulbasaur
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const input = () => screen.findByRole('combobox', { name: 'Seu palpite' })
const messy = () => screen.findByRole('heading', { level: 1, name: 'Que bagunça!' })

test('a Pokédex fica bagunçada ao abrir o modo Descrição e se arruma ao acertar', async () => {
  const user = userEvent.setup()
  open('/jogo/descricao?livre=1')
  await user.type(await input(), 'Gengar{Enter}')
  await user.click(screen.getByRole('link', { name: 'Pokédex' }))
  await messy()
  expect(screen.queryByRole('heading', { name: 'Kanto' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Fogo' })).not.toBeInTheDocument()
  expect(screen.queryByText('0025')).not.toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Voltar ao jogo' }))
  expect(await screen.findByText('4 chances')).toBeInTheDocument() // a mesma partida, sem chances de volta
  await user.type(await input(), 'Bulbasaur{Enter}')
  expect(await screen.findByText('A Pokédex voltou ao normal.')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Pokédex' }))
  expect(await screen.findByRole('heading', { name: 'Kanto' })).toBeInTheDocument()
}, 30000)

test('os outros modos não mexem na Pokédex', async () => {
  open('/jogo/classico?livre=1')
  await input()
  cleanup()
  open('/jogo/silhueta')
  await input()
  cleanup()
  open('/pokedex')
  expect(await screen.findByRole('heading', { name: 'Kanto' })).toBeInTheDocument()
}, 30000)

test('perder as 5 chances não arruma: só acertando', async () => {
  const user = userEvent.setup()
  open('/jogo/descricao?livre=1')
  for (const name of ['Gengar', 'Pikachu', 'Eevee', 'Snorlax', 'Lucario']) await user.type(await input(), `${name}{Enter}`)
  await screen.findByRole('heading', { name: 'Era Bulbasaur' })
  await user.click(screen.getByRole('link', { name: 'Pokédex' }))
  await messy()
}, 30000)

test('na bagunça a busca por nome funciona, por número não, e a ficha esconde a descrição', async () => {
  const user = userEvent.setup()
  localStorage.setItem('pokedex:embaralhada', JSON.stringify({ seed: 7, path: '/jogo/descricao' }))
  open('/pokedex')
  await messy()
  const box = screen.getByRole('searchbox')
  await user.type(box, '25')
  expect(await screen.findByText('Nenhum Pokémon com esse nome.')).toBeInTheDocument()
  await user.clear(box)
  await user.type(box, 'pikachu')
  await user.click(await screen.findByRole('link', { name: /Pikachu/ }))
  expect(await screen.findByText(/Descrição escondida/)).toBeInTheDocument()
  expect(screen.queryByText(/bolsas elétricas/)).not.toBeInTheDocument()
}, 30000)

test('aviso salvo inválido deixa a Pokédex normal, e a ordem embaralhada traz todos', async () => {
  localStorage.setItem('pokedex:embaralhada', '{"seed":"x","path":"https://exemplo.com"}')
  open('/pokedex')
  expect(await screen.findByRole('heading', { name: 'Kanto' })).toBeInTheDocument()
  const order = scrambledOrder(dex, 7)
  expect(new Set(order).size).toBe(1025)
  expect(order.slice(0, 20)).not.toEqual(dex.slice(0, 20))
  expect(scrambledOrder(dex, 7)).toEqual(order)
}, 30000)

test('rever o Pokémon do dia já acertado não arruma a partida livre em andamento', async () => {
  const user = userEvent.setup()
  open('/jogo/descricao')
  await user.type(await input(), `${dailyPokemon(dex, 'descricao', dayKey(new Date())).name}{Enter}`)
  await screen.findByText('A Pokédex voltou ao normal.')
  await user.click(screen.getByRole('link', { name: 'Jogar no modo livre' }))
  await input()
  await user.click(screen.getByRole('link', { name: 'Voltar ao Pokémon do dia' }))
  await screen.findByRole('heading', { name: /^É .+!$/ })
  await user.click(screen.getByRole('link', { name: 'Pokédex' }))
  await messy()
}, 30000)
