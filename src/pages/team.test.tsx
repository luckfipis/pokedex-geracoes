// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

let failing: string[]
beforeEach(() => {
  failing = []
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) =>
    failing.some((f) => url.includes(f)) ? new Response('erro', { status: 500 }) : new Response(readFileSync(url.includes('meta-doubles') ? 'scripts/fixtures/meta-2026-11.json' : `public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const field = () => screen.findByRole('combobox', { name: 'Pokémon que você quer no time' })
const build = async (user: ReturnType<typeof userEvent.setup>) => user.click(await screen.findByRole('button', { name: 'Montar time' }))
const cards = () => within(screen.getByRole('list', { name: 'Time montado' })).getAllByRole('article')

test('montar sem escolher nada gera 6 cartões completos', async () => {
  const user = userEvent.setup()
  open('/times')
  await build(user)
  expect(cards()).toHaveLength(6)
  for (const card of cards()) {
    const inside = within(card)
    for (const label of ['Item', 'Habilidade', 'Natureza', 'Pontos']) expect(inside.getByText(label)).toBeInTheDocument()
    expect(inside.getByText(/^\d+(\/\d+){5}$/)).toBeInTheDocument()
    expect(within(inside.getByRole('list', { name: 'Golpes' })).getAllByRole('listitem')).toHaveLength(4)
    expect(within(inside.getByRole('list', { name: 'Por que entrou' })).getAllByRole('listitem').length).toBeGreaterThan(0)
  }
  expect(screen.getByRole('heading', { name: 'Nota do time' })).toBeInTheDocument()
  expect(screen.getByRole('table', { name: 'Pontos fracos do time' })).toBeInTheDocument()
})

test('o Pokémon escolhido fica no time, e tirar recalcula', async () => {
  const user = userEvent.setup()
  open('/times')
  await user.type(await field(), 'torkoal{Enter}')
  await build(user)
  const names = () => cards().map((c) => within(c).getByRole('heading', { level: 3 }).textContent)
  expect(names()).toContain('Torkoal')
  await user.click(screen.getByRole('button', { name: 'Tirar Torkoal' }))
  expect(names()).not.toContain('Torkoal')
  expect(cards()).toHaveLength(6)
})

test('cada escolha impossível tem mensagem em português', async () => {
  const user = userEvent.setup()
  open('/times?com=Sneasler&com=Salamence-Mega&com=Gengar-Mega')
  await user.type(await field(), 'kyogre{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('Kyogre não aparece neste formato')
  await user.type(await field(), 'salamence{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('já está no time')
  await user.type(await field(), 'mega gardevoir{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('no máximo duas Megas')
  await user.type(await field(), 'milotic{Enter}')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  await user.type(await field(), 'rillaboom{Enter}')
  expect(screen.getByText(/Você já escolheu cinco/)).toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
})

test('endereço com escolha inválida avisa em vez de quebrar', async () => {
  open('/times?com=Garchomp&com=Garchomp-Mega-Z&com=Inventado')
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Montar time' })).toBeDisabled()
  cleanup()
  open('/times?com=Sneasler&com=Kingambit&com=Rillaboom&com=Incineroar&com=Garchomp&com=Milotic')
  expect(await screen.findByRole('alert')).toHaveTextContent('até cinco')
})

test('alternar entre as opções e copiar o time', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(navigator.clipboard, 'writeText')
  open('/times')
  await build(user)
  const first = cards().map((c) => c.textContent).join()
  await user.click(screen.getByRole('button', { name: /^Opção 2/ }))
  expect(screen.getByRole('button', { name: /^Opção 2/ })).toHaveAttribute('aria-pressed', 'true')
  expect(cards().map((c) => c.textContent).join()).not.toBe(first)
  await user.click(screen.getByRole('button', { name: 'Copiar time' }))
  expect(write.mock.calls[0][0]).toMatch(/ @ .+\n[\s\S]*Nature\n- /)
  expect(await screen.findByText('Time copiado')).toBeInTheDocument()
})

test('informa a fonte e permite tentar de novo', async () => {
  const user = userEvent.setup()
  failing = ['meta-doubles']
  open('/times')
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
  failing = []
  await user.click(retry)
  expect(await screen.findByText(/novembro de 2026.*Champions VGC 2026.*1\.063\.949 partidas/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Times' })).toBeInTheDocument()
})

test('sugestões dos times mostram a foto, inclusive da Mega', async () => {
  const user = userEvent.setup()
  open('/times')
  await user.type(await field(), 'salamence')
  const image = (name: string) => screen.getByRole('option', { name }).querySelector('img')!.getAttribute('src')
  expect(image('Mega Salamence')).toMatch(/official-artwork\/10089\.png$/)
  await user.clear(await field())
  await user.type(await field(), 'torkoal')
  expect(image('Torkoal')).toBe('/thumbs/324.webp')
})
