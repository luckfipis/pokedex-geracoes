// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { clearDataCache } from '../data/load'
import type { Pokemon } from '../data/types'
import { dailyPokemon } from '../game/daily'
import { Site } from '../Site'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(url.includes('meta-doubles') ? 'scripts/fixtures/meta-2026-11.json' : `public${url}`, 'utf8')))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers() })

const open = (path: string) => { window.history.replaceState(null, '', path); return render(<Site />) }
const team = () => screen.findByRole('combobox', { name: 'Pokémon que você quer no time' })
const guess = () => screen.findByRole('combobox', { name: 'Seu palpite' })

test('digitar na busca não devolve o texto antigo ao campo', async () => {
  open('/pokedex?geracao=1')
  const box = await screen.findByRole<HTMLInputElement>('searchbox')
  // Fora do act, como no navegador: o valor precisa valer logo depois do evento.
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  env.IS_REACT_ACT_ENVIRONMENT = false
  try {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    set.call(box, 'cha')
    box.dispatchEvent(new Event('input', { bubbles: true }))
    await Promise.resolve()
    expect(box.value).toBe('cha')
  } finally {
    env.IS_REACT_ACT_ENVIRONMENT = true
  }
})

test.each([['gengar', 'Gengar'], ['charizard', 'Charizard'], ['arcanine', 'Arcanine'], ['indeedee', 'Indeedee'], ['94', 'Gengar']])(
  'no time, digitar %s e Enter adiciona %s', async (text, name) => {
    const user = userEvent.setup()
    open('/times')
    await user.type(await team(), `${text}{Enter}`)
    expect(screen.getByRole('button', { name: `Tirar ${name}` })).toBeInTheDocument()
  })

test('número de quem está no formato não aparece como fora dele', async () => {
  const user = userEvent.setup()
  open('/times')
  await user.type(await team(), '25')
  expect(screen.getByRole('option', { name: 'Pikachu' })).toBeInTheDocument()
  expect(screen.queryByRole('option', { name: /Pikachu \(fora/ })).not.toBeInTheDocument()
})

test('repetir um nome já tentado avisa, sem gastar palpite em outro Pokémon', async () => {
  const user = userEvent.setup()
  open('/jogo/classico?livre=1')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await user.type(await guess(), 'mew{Enter}')
  await user.type(await guess(), 'mew{Enter}')
  expect(screen.getByText('Você já tentou esse Pokémon')).toBeInTheDocument()
  expect(within(screen.getByRole('list', { name: 'Palpites' })).getAllByRole('listitem')).toHaveLength(1)
})

test('primeiro palpite depois da meia-noite vale para o novo dia', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-13T02:58:00Z') })
  const user = userEvent.setup()
  open('/jogo/classico')
  const field = await guess()
  vi.setSystemTime(new Date('2026-12-13T03:05:00Z'))
  await user.type(field, `${dailyPokemon(dex, 'classico', '2026-12-13').name}{Enter}`)
  expect(await screen.findByText(/Sequência: 1 dia/)).toBeInTheDocument()
  expect(screen.getByText(/Pokémon do dia 13\/12\/2026/)).toBeInTheDocument()
})

test('o foco do teclado vai para o campo ao tirar do time e ao jogar outra vez', async () => {
  const user = userEvent.setup()
  open('/times?com=Sneasler')
  await user.click(await screen.findByRole('button', { name: 'Tirar Sneasler' }))
  expect(await team()).toHaveFocus()
  cleanup()
  open('/jogo/classico?livre=1')
  await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))
  await user.click(screen.getByRole('button', { name: 'Jogar outra vez' }))
  expect(await guess()).toHaveFocus()
})
