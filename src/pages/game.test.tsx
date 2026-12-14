// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { clearDataCache } from '../data/load'
import type { Pokemon } from '../data/types'
import { dailyPokemon, type Mode } from '../game/daily'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))
const TODAY = '2026-12-12'
const answerOf = (mode: Mode, day = TODAY) => dailyPokemon(dex, mode, day)
const wrongFor = (mode: Mode) => dex.filter((p) => p.id !== answerOf(mode).id && /^[A-Z][a-z]{6,}$/.test(p.name)).slice(0, 8)

let failing: string[]
let descriptions: Record<string, string>
let drawn: ReturnType<typeof vi.fn>

beforeEach(() => {
  failing = []
  descriptions = {}
  drawn = vi.fn()
  localStorage.clear()
  sessionStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-12T15:00:00Z') })
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubGlobal('fetch', async (url: string) => {
    if (failing.some((f) => url.includes(f))) return new Response('erro', { status: 500 })
    if (url.endsWith('.png')) return new Response('imagem')
    return new Response(url.includes('descriptions-pt') ? JSON.stringify(descriptions) : readFileSync(`public${url}`, 'utf8'))
  })
  vi.stubGlobal('createImageBitmap', async () => ({ width: 475, height: 475, close() {} }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    { clearRect() {}, fillRect() {}, drawImage: drawn } as unknown as CanvasRenderingContext2D & null)
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers() })

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const input = () => screen.findByRole('combobox', { name: 'Seu palpite' })
const guesses = () => screen.getByRole('list', { name: 'Palpites' })

test('digitar e teclar Enter registra o palpite, com dica em texto', async () => {
  const user = userEvent.setup()
  const [wrong] = wrongFor('classico')
  open('/jogo/classico')
  await user.type(await input(), `${wrong.name.toLowerCase()}{Enter}`)
  const row = within(guesses()).getByRole('listitem', { name: wrong.name })
  expect(within(row).getAllByText(/^(Certo|Outra posição|Errado|Maior|Menor|Mais nova|Mais antiga)$/)).toHaveLength(7)
  expect(await input()).toHaveValue('')
})

test('setas escolhem a sugestão e nome desconhecido não conta', async () => {
  const user = userEvent.setup()
  open('/jogo/classico')
  const field = await input()
  await user.type(field, 'charm')
  const options = screen.getAllByRole('option')
  await user.keyboard('{ArrowDown}{ArrowDown}')
  expect(options[1]).toHaveAttribute('aria-selected', 'true')
  expect(field).toHaveAttribute('aria-activedescendant', options[1].id)
  await user.keyboard('{Enter}')
  expect(within(guesses()).getByRole('listitem', { name: 'Charmeleon' })).toBeInTheDocument()
  await user.type(field, 'xyzxyz{Enter}')
  expect(screen.getByText('Nenhum Pokémon com esse nome')).toBeInTheDocument()
  expect(within(guesses()).getAllByRole('listitem')).toHaveLength(1)
})

test('recarregar mantém os palpites', async () => {
  const user = userEvent.setup()
  const [wrong] = wrongFor('classico')
  open('/jogo/classico')
  await user.type(await input(), `${wrong.name}{Enter}`)
  cleanup()
  open('/jogo/classico')
  await input()
  expect(within(guesses()).getByRole('listitem', { name: wrong.name })).toBeInTheDocument()
})

test('vencer mostra resultado, sequência, tempo e copia o texto', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(navigator.clipboard, 'writeText')
  open('/jogo/classico')
  await user.type(await input(), `${answerOf('classico').name}{Enter}`)
  expect(await screen.findByRole('heading', { name: `É ${answerOf('classico').name}!` })).toBeInTheDocument()
  expect(screen.getByText(/Sequência: 1 dia/)).toBeInTheDocument()
  expect(screen.getByText(/Próximo Pokémon em 12h/)).toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Copiar resultado' }))
  expect(write.mock.calls[0][0]).toContain('12/12/2026')
  expect(await screen.findByText('Resultado copiado')).toBeInTheDocument()
})

test('se copiar falhar, o texto fica à mão para copiar', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
  open('/jogo/classico')
  await user.type(await input(), `${answerOf('classico').name}{Enter}`)
  await user.click(screen.getByRole('button', { name: 'Copiar resultado' }))
  expect(((await screen.findByRole('textbox', { name: 'Copie o texto abaixo' })) as HTMLTextAreaElement).value).toContain('🟩')
})

test('virar a meia-noite com a página aberta oferece o novo Pokémon', async () => {
  const user = userEvent.setup()
  open('/jogo/classico')
  await user.type(await input(), `${answerOf('classico').name}{Enter}`)
  vi.setSystemTime(new Date('2026-12-13T03:00:01Z'))
  await user.click(await screen.findByRole('button', { name: 'Jogar o Pokémon de hoje' }, { timeout: 3000 }))
  expect(await input()).toBeInTheDocument()
  await user.type(await input(), `${answerOf('classico', '2026-12-13').name}{Enter}`)
  expect(await screen.findByText(/Sequência: 2 dias/)).toBeInTheDocument()
})

test('modo livre não altera o progresso do dia e permite jogar de novo', async () => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  open('/jogo/classico?livre=1')
  await user.type(await input(), 'bulbasaur{Enter}')
  expect(await screen.findByRole('heading', { name: 'É Bulbasaur!' })).toBeInTheDocument()
  expect(screen.queryByText(/Sequência/)).not.toBeInTheDocument()
  expect(localStorage.length).toBe(0)
  await user.click(screen.getByRole('button', { name: 'Jogar outra vez' }))
  expect(await input()).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Mostrar resposta' }))
  expect(await screen.findByRole('heading', { name: /^Era / })).toBeInTheDocument()
})

test('silhueta não entrega a resposta e revela uma parte por erro', async () => {
  const user = userEvent.setup()
  const answer = answerOf('silhueta')
  const { container } = open('/jogo/silhueta')
  expect(await screen.findByRole('img', { name: 'Silhueta misteriosa' })).toBeInTheDocument()
  await vi.waitFor(() => expect(drawn).toHaveBeenCalledTimes(1))
  const html = container.innerHTML.toLowerCase()
  expect(html).not.toContain(answer.name.toLowerCase())
  expect(html).not.toContain(answer.slug)
  expect(html).not.toMatch(new RegExp(`\\b0*${answer.id}\\b`))
  drawn.mockClear()
  await user.type(await input(), `${wrongFor('silhueta')[0].name}{Enter}`)
  expect(drawn).toHaveBeenCalledTimes(2) // silhueta e uma parte revelada
})

test('falha na imagem da silhueta permite tentar de novo', async () => {
  const user = userEvent.setup()
  failing = ['.png']
  const { container } = open('/jogo/silhueta')
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
  expect(container.innerHTML).not.toContain(answerOf('silhueta').name)
  failing = []
  await user.click(retry)
  expect(await screen.findByRole('img', { name: 'Silhueta misteriosa' })).toBeInTheDocument()
})

test('descrição esconde o nome e dá dicas depois de 3 e 6 erros', async () => {
  const user = userEvent.setup()
  const answer = answerOf('descricao')
  descriptions = { [answer.id]: `${answer.name} guarda um segredo.` }
  open('/jogo/descricao')
  expect(await screen.findByText('??? guarda um segredo.')).toBeInTheDocument()
  expect(screen.queryByText(/^Região: /)).not.toBeInTheDocument()
  for (const [i, p] of wrongFor('descricao').slice(0, 6).entries()) {
    await user.type(await input(), `${p.name}{Enter}`)
    expect(Boolean(screen.queryByText(/^Região: /))).toBe(i >= 2)
    expect(Boolean(screen.queryByText(/^Tipo: /))).toBe(i >= 5)
  }
}, 20000)

test('menu leva ao jogo e modo inexistente avisa', async () => {
  const user = userEvent.setup()
  open('/pokemon/pikachu')
  await user.click(await screen.findByRole('link', { name: 'Jogo' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Quem é esse Pokémon?' })).toBeInTheDocument()
  cleanup()
  open('/jogo/nada')
  expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
})

test('cada sugestão mostra a foto do Pokémon', async () => {
  const user = userEvent.setup()
  open('/jogo/silhueta')
  await user.type(await input(), 'charm')
  const [first] = screen.getAllByRole('option')
  expect(first).toHaveAccessibleName('Charmander')
  expect(first.querySelector('img')).toHaveAttribute('src', '/thumbs/4.webp')
})

test('a lista traz todos os que combinam, e as setas rolam até o escolhido', async () => {
  const user = userEvent.setup()
  const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
  open('/jogo/classico')
  await user.type(await input(), 'ch')
  const options = screen.getAllByRole('option')
  expect(options.length).toBe(dex.filter((p) => p.name.toLowerCase().replace(/[^a-z]/g, '').includes('ch')).length)
  expect(options.length).toBeGreaterThan(6)
  await user.keyboard('{ArrowDown>8/}')
  expect(options[7]).toHaveAttribute('aria-selected', 'true')
  expect(scroll.mock.contexts).toContain(options[7])
})

test('clicar na barra de rolagem da lista não fecha as sugestões', async () => {
  const user = userEvent.setup()
  open('/jogo/classico')
  await user.type(await input(), 'ch')
  await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('listbox') })
  expect(screen.getAllByRole('option').length).toBeGreaterThan(6)
})

/** Conta as notas tocadas, sem depender de qual melodia é. */
const notes: number[] = [] // o jogo reaproveita o mesmo áudio entre as páginas
function stubAudio() {
  notes.length = 0
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} })
  vi.stubGlobal('AudioContext', class {
    currentTime = 0
    state = 'running'
    destination = {}
    resume() { return Promise.resolve() }
    createGain() { return { gain: param(), connect: (x: unknown) => x } }
    createOscillator() { return { type: '', frequency: { ...param(), setValueAtTime: (f: number) => notes.push(f) }, connect: (x: unknown) => x, start() {}, stop() {} } }
  })
  return notes
}
const stage = (root: HTMLElement) => root.querySelector('.game-stage')!

test('errar e acertar têm animação e sons diferentes', async () => {
  const user = userEvent.setup()
  const notes = stubAudio()
  const { container } = open('/jogo/classico')
  const [a, b] = wrongFor('classico')
  await user.type(await input(), `${a.name}{Enter}`)
  const firstError = stage(container).getAttribute('data-fx')
  expect(firstError).toMatch(/^erro/)
  const errorNotes = notes.splice(0)
  expect(errorNotes.length).toBeGreaterThan(0)
  await user.type(await input(), `${b.name}{Enter}`)
  expect(stage(container).getAttribute('data-fx')).toMatch(/^erro/)
  expect(stage(container).getAttribute('data-fx')).not.toBe(firstError) // recomeça a cada erro
  notes.splice(0)
  await user.type(await input(), `${answerOf('classico').name}{Enter}`)
  expect(stage(container)).toHaveAttribute('data-fx', 'acerto')
  expect(container.querySelector('.confetti')).toHaveAttribute('aria-hidden', 'true')
  expect(notes).not.toEqual(errorNotes)
  expect(notes.length).toBeGreaterThan(0)
})

test('reabrir um jogo já vencido não repete a festa', async () => {
  const user = userEvent.setup()
  const notes = stubAudio()
  open('/jogo/classico')
  await user.type(await input(), `${answerOf('classico').name}{Enter}`)
  cleanup()
  notes.splice(0)
  const { container } = open('/jogo/classico')
  await screen.findByRole('heading', { name: `É ${answerOf('classico').name}!` })
  expect(notes).toEqual([])
  expect(container.querySelector('.confetti')).toBeNull()
})

test('desligar o som silencia o jogo, mantém a animação e fica guardado', async () => {
  const user = userEvent.setup()
  const notes = stubAudio()
  open('/jogo/classico')
  const toggle = await screen.findByRole('button', { name: 'Som do jogo' })
  expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-pressed', 'false')
  cleanup()
  const { container } = open('/jogo/silhueta')
  expect(await screen.findByRole('button', { name: 'Som do jogo' })).toHaveAttribute('aria-pressed', 'false')
  await user.type(await input(), `${wrongFor('silhueta')[0].name}{Enter}`)
  expect(stage(container).getAttribute('data-fx')).toMatch(/^erro/)
  expect(notes).toEqual([])
  await user.click(screen.getByRole('button', { name: 'Som do jogo' }))
  expect(notes.length).toBeGreaterThan(0) // ao ligar, um toque mostra que funciona
})

test.each(['classico', 'silhueta', 'descricao'])('modo livre %s dá 5 chances e depois mostra a resposta', async (mode) => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0) // Bulbasaur
  const { container } = open(`/jogo/${mode}?livre=1`)
  expect(await screen.findByText('5 chances')).toBeInTheDocument()
  for (const name of ['Gengar', 'Pikachu', 'Eevee', 'Snorlax']) await user.type(await input(), `${name}{Enter}`)
  expect(screen.getByText('1 chance')).toBeInTheDocument()
  await user.type(await input(), 'Lucario{Enter}')
  expect(await screen.findByRole('heading', { name: 'Era Bulbasaur' })).toBeInTheDocument()
  expect(screen.getByText('Suas 5 chances acabaram.')).toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  expect(container.querySelector('.confetti')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Jogar outra vez' }))
  expect(screen.getByText('5 chances')).toBeInTheDocument()
})

test('acertar na quinta chance vale, e as dicas da descrição livre cabem nas 5 chances', async () => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  open('/jogo/descricao?livre=1')
  await user.type(await input(), 'Gengar{Enter}')
  await user.type(await input(), 'Pikachu{Enter}')
  expect(screen.getByText(/^Região: /)).toBeInTheDocument()
  expect(screen.queryByText(/^Tipo: /)).not.toBeInTheDocument()
  await user.type(await input(), 'Eevee{Enter}')
  await user.type(await input(), 'Snorlax{Enter}')
  expect(screen.getByText(/^Tipo: /)).toBeInTheDocument()
  await user.type(await input(), 'Bulbasaur{Enter}')
  expect(await screen.findByRole('heading', { name: 'É Bulbasaur!' })).toBeInTheDocument()
})

test('o Pokémon do dia continua sem limite', async () => {
  open('/jogo/classico')
  await input()
  expect(screen.queryByText(/chances?$/)).not.toBeInTheDocument()
})

test('o modo Descrição começa embaralhando a Pokédex, e só no começo', async () => {
  const user = userEvent.setup()
  const { container } = open('/jogo/descricao?livre=1')
  await input()
  expect(container.querySelector('.shuffle')).toHaveAttribute('aria-hidden', 'true')
  expect(container.querySelectorAll('.shuffle img').length).toBeGreaterThan(10)
  await vi.waitFor(() => expect(container.querySelector('.shuffle')).toBeNull(), { timeout: 4000 })
  await user.type(await input(), 'Gengar{Enter}')
  expect(container.querySelector('.shuffle')).toBeNull()
  cleanup()
  const other = open('/jogo/classico?livre=1')
  await input()
  expect(other.container.querySelector('.shuffle')).toBeNull()
})
