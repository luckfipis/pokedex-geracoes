// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

let failing: string[]
let descriptions: Record<string, string>

beforeEach(() => {
  failing = []
  descriptions = {}
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) => {
    if (failing.some((f) => url.includes(f))) return new Response('erro', { status: 500 })
    const body = url.includes('descriptions-pt') ? JSON.stringify(descriptions) : readFileSync(`public${url}`, 'utf8')
    return new Response(body)
  })
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test('filtrar por Fogo e geração 1 mostra Charizard e esconde Pikachu', async () => {
  const user = userEvent.setup()
  open('/pokedex')
  await user.click(await screen.findByRole('button', { name: 'Fogo' }))
  await user.selectOptions(screen.getByRole('combobox', { name: 'Região' }), '1')
  expect(screen.getByRole('link', { name: /Charizard/ })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Pikachu/ })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Fogo' })).toHaveAttribute('aria-pressed', 'true')
}, 20000)

test('filtros vêm do endereço e continuam ao voltar da página do Pokémon', async () => {
  const user = userEvent.setup()
  open('/pokedex?q=char&tipo=fire&geracao=1')
  await user.click(await screen.findByRole('link', { name: /Charizard/ }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Charizard' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Voltar à Pokédex' }))
  expect(await screen.findByRole('searchbox')).toHaveValue('char')
  expect(screen.queryByRole('link', { name: /Bulbasaur/ })).not.toBeInTheDocument()
})

test('busca sem resultado orienta e permite limpar', async () => {
  const user = userEvent.setup()
  open('/pokedex?q=xyzxyz')
  await user.click(await screen.findByRole('button', { name: 'Limpar filtros' }))
  expect(screen.getByRole('searchbox')).toHaveValue('')
}, 20000)

test('página do Charizard mostra fraquezas, evolução, atributos e habilidades', async () => {
  open('/pokemon/charizard')
  await screen.findByRole('heading', { level: 1, name: 'Charizard' })
  const weak = screen.getByRole('region', { name: 'Fraquezas' })
  expect(within(weak).getByText('Pedra').closest('li')).toHaveTextContent('4×')
  const evolution = screen.getByRole('region', { name: 'Evolução' })
  expect(within(evolution).getByRole('link', { name: /Charmander/ })).toBeInTheDocument()
  expect(within(evolution).getByText('Nível 36')).toBeInTheDocument()
  expect(screen.getByText('Solar Power')).toBeInTheDocument()
  expect(screen.getByText('534')).toBeInTheDocument()
})

test('imunidade da única habilidade conta nas fraquezas', async () => {
  open('/pokemon/eelektross')
  await screen.findByRole('heading', { level: 1, name: 'Eelektross' })
  expect(within(screen.getByRole('region', { name: 'Fraquezas' })).queryByText('Terra')).not.toBeInTheDocument()
})

test('descrição usa a tradução e, sem ela, avisa que está em inglês', async () => {
  descriptions = { 6: 'Cospe fogo quente o bastante para derreter pedras.' }
  open('/pokemon/charizard')
  expect(await screen.findByText(/derreter pedras/)).toBeInTheDocument()
  expect(screen.queryByText('Descrição em inglês')).not.toBeInTheDocument()
  cleanup()
  open('/pokemon/pikachu')
  expect(await screen.findByText('Descrição em inglês')).toBeInTheDocument()
})

test('traduções fora do ar não derrubam a página', async () => {
  failing = ['descriptions-pt']
  open('/pokemon/pikachu')
  expect(await screen.findByText('Descrição em inglês')).toBeInTheDocument()
})

test('endereço desconhecido avisa e oferece a Pokédex', async () => {
  open('/pokemon/nao-existe')
  expect(await screen.findByRole('heading', { name: 'Pokémon não encontrado' })).toBeInTheDocument()
  cleanup()
  open('/qualquer-coisa')
  expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
})

test('falha ao carregar permite tentar de novo', async () => {
  const user = userEvent.setup()
  failing = ['dex.json']
  open('/pokemon/pikachu')
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
  failing = []
  await user.click(retry)
  expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument()
})
