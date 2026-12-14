// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'

const play = vi.fn()
const played: string[] = []

beforeEach(() => {
  localStorage.clear()
  played.length = 0
  play.mockReset().mockResolvedValue(undefined)
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('Audio', class { volume = 1; constructor(url: string) { played.push(url) } play = play; pause() {} })
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const device = (region: string) => screen.findByRole('region', { name: `Pokédex de ${region}` })

test.each([
  ['charizard', 'Kanto', 'Charizard', /red-blue/], ['togepi', 'Johto', 'Togepi', /crystal\/animated/], ['absol', 'Hoenn', 'Absol', /emerald/],
  ['turtwig', 'Sinnoh', 'Turtwig', /platinum/], ['zorua', 'Unova', 'Zorua', /black-white\/animated/], ['froakie', 'Kalos', 'Froakie', /x-y/],
  ['rowlet', 'Alola', 'Rowlet', /home/], ['wooloo', 'Galar e Hisui', 'Wooloo', /home/], ['lechonk', 'Paldea', 'Lechonk', /home/],
])(
  '%s aparece no aparelho de %s com a imagem da época', async (slug, region, name, image) => {
    open(`/pokemon/${slug}`)
    const box = within(await device(region))
    expect(box.getByRole('heading', { level: 1, name })).toBeInTheDocument()
    expect(box.getByRole('img', { name }).getAttribute('src')).toMatch(image)
    expect(box.getByRole('list', { name: 'Tipos' })).toBeInTheDocument()
    for (const button of ['Som', 'Época', 'Atual']) expect(box.getByRole('button', { name: button })).toBeInTheDocument()
    expect(box.getByRole('link', { name: /^Próximo: / })).toBeInTheDocument()
    expect(box.getByRole('link', { name: /^Anterior: / })).toBeInTheDocument()
  })

test('trocar para a imagem atual vale também para o próximo Pokémon', async () => {
  const user = userEvent.setup()
  open('/pokemon/charmeleon')
  const box = within(await device('Kanto'))
  expect(box.getByRole('button', { name: 'Época' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(box.getByRole('button', { name: 'Atual' }))
  expect(box.getByRole('img', { name: 'Charmeleon' }).getAttribute('src')).toMatch(/official-artwork/)
  await user.click(box.getByRole('link', { name: 'Próximo: Charizard' }))
  expect((await screen.findByRole('img', { name: 'Charizard' })).getAttribute('src')).toMatch(/official-artwork/)
})

test('setas: o primeiro não tem anterior, e a ligação só anima na chegada', async () => {
  const user = userEvent.setup()
  open('/pokemon/bulbasaur')
  const first = await device('Kanto')
  expect(first).toHaveAttribute('data-boot', 'on')
  expect(within(first).queryByRole('link', { name: /^Anterior/ })).not.toBeInTheDocument()
  await user.click(within(first).getByRole('link', { name: 'Próximo: Ivysaur' }))
  await screen.findByRole('heading', { level: 1, name: 'Ivysaur' })
  const second = await device('Kanto')
  expect(second).toHaveAttribute('data-boot', 'off')
  expect(within(second).getByRole('link', { name: 'Anterior: Bulbasaur' })).toBeInTheDocument()
})

test('o botão de som toca o grito e avisa quando não dá', async () => {
  const user = userEvent.setup()
  open('/pokemon/pikachu')
  const box = within(await device('Kanto'))
  await user.click(box.getByRole('button', { name: 'Som' }))
  expect(played[0]).toMatch(/legacy\/25\.ogg$/)
  expect(box.queryByText('O som não tocou')).not.toBeInTheDocument()
  play.mockRejectedValue(new Error('sem suporte'))
  await user.click(box.getByRole('button', { name: 'Som' }))
  expect(await box.findByText('O som não tocou')).toBeInTheDocument()
})

test('imagem que falha oferece tentar de novo', async () => {
  const user = userEvent.setup()
  open('/pokemon/pikachu')
  const box = within(await device('Kanto'))
  fireEvent.error(box.getByRole('img', { name: 'Pikachu' }))
  expect(box.queryByRole('img', { name: 'Pikachu' })).not.toBeInTheDocument()
  await user.click(box.getByRole('button', { name: 'Tentar de novo' }))
  expect(box.getByRole('img', { name: 'Pikachu' })).toBeInTheDocument()
})

test('voltar à lista pelas setas mantém os filtros', async () => {
  const user = userEvent.setup()
  open('/pokedex?q=char&geracao=1')
  await user.click(await screen.findByRole('link', { name: /Charmander/ }))
  await user.click(within(await device('Kanto')).getByRole('link', { name: 'Próximo: Charmeleon' }))
  await screen.findByRole('heading', { level: 1, name: 'Charmeleon' })
  await user.click(screen.getByRole('link', { name: 'Voltar à Pokédex' }))
  expect(await screen.findByRole('searchbox')).toHaveValue('char')
})

test('entrar em outra região liga o aparelho dela', async () => {
  const user = userEvent.setup()
  open('/pokemon/mew')
  await user.click(within(await device('Kanto')).getByRole('link', { name: 'Próximo: Chikorita' }))
  expect(await device('Johto')).toHaveAttribute('data-boot', 'on')
})

test('a lista mostra o aparelho de cada região, só como enfeite', async () => {
  const { container } = open('/pokedex')
  await screen.findByRole('heading', { name: 'Kanto' })
  const icons = container.querySelectorAll('.region-head .device-icon')
  expect(icons).toHaveLength(9)
  icons.forEach((icon) => expect(icon).toHaveAttribute('aria-hidden', 'true'))
}, 20000)

test('Atual toca o grito de hoje e Época volta ao antigo', async () => {
  const user = userEvent.setup()
  open('/pokemon/pikachu')
  const box = within(await device('Kanto'))
  await user.click(box.getByRole('button', { name: 'Atual' }))
  expect(played).toEqual([expect.stringMatching(/latest\/25\.ogg$/)])
  await user.click(box.getByRole('button', { name: 'Som' }))
  expect(played[1]).toMatch(/latest\/25\.ogg$/)
  await user.click(box.getByRole('button', { name: 'Época' }))
  expect(played[2]).toMatch(/legacy\/25\.ogg$/)
})
