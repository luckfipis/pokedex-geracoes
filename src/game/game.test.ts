// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import type { Pokemon } from '../data/types'
import { compare } from './compare'
import { dailyPokemon, dayKey, msToNextDay } from './daily'
import { drawPokemon } from './deck'
import { maskName } from './mask'
import { shareText } from './share'
import { loadProgress, registerGuess, saveProgress, type Progress } from './storage'

const dex: Pokemon[] = JSON.parse(readFileSync('public/data/dex.json', 'utf8'))
const byName = (name: string) => dex.find((p) => p.name === name)!
const charizard = byName('Charizard')
const gyarados = byName('Gyarados')
const addDays = (n: number) => new Date(Date.UTC(2026, 11, 12 + n)).toISOString().slice(0, 10)

beforeEach(() => localStorage.clear())

describe('dia', () => {
  test('vira à meia-noite de Brasília', () => {
    expect(dayKey(new Date('2026-12-13T02:59:00Z'))).toBe('2026-12-12')
    expect(dayKey(new Date('2026-12-13T03:00:00Z'))).toBe('2026-12-13')
  })
  test('tempo até o próximo dia', () => {
    expect(msToNextDay(new Date('2026-12-13T02:59:00Z'))).toBe(60_000)
    expect(msToNextDay(new Date('2026-12-13T03:00:00Z'))).toBe(86_400_000)
  })
  test('1025 dias sem repetir, e modos com sequências diferentes', () => {
    const days = Array.from({ length: 1025 }, (_, i) => addDays(i))
    const ids = (mode: 'classico' | 'silhueta') => days.map((d) => dailyPokemon(dex, mode, d).id)
    const classic = ids('classico')
    expect(new Set(classic).size).toBe(1025)
    expect(classic.filter((id, i) => id === ids0[i]).length).toBeLessThan(20)
  }, 20000)
  const ids0 = Array.from({ length: 1025 }, (_, i) => dailyPokemon(dex, 'silhueta', addDays(i)).id)
  test('mesma resposta para o mesmo dia e funciona em data anterior', () => {
    expect(dailyPokemon(dex, 'classico', '2026-12-12')).toBe(dailyPokemon(dex, 'classico', '2026-12-12'))
    expect(dailyPokemon(dex, 'classico', '2020-01-01')).toBeDefined()
  })
})

describe('comparação', () => {
  test('maior e menor falam da resposta', () => {
    expect(compare(charizard, gyarados)).toEqual({
      tipo1: 'errado', tipo2: 'certo', geracao: 'certo', cor: 'errado', estagio: 'menor', altura: 'maior', peso: 'maior',
    })
  })
  test('tipo na outra posição é parcial, e dois sem segundo tipo é certo', () => {
    expect(compare(byName('Tornadus'), charizard)).toMatchObject({ tipo1: 'parcial' })
    expect(compare(byName('Pikachu'), byName('Raichu'))).toMatchObject({ tipo1: 'certo', tipo2: 'certo' })
    expect(compare(byName('Charmander'), charizard)).toMatchObject({ tipo1: 'certo', tipo2: 'errado' })
  })
})

describe('progresso', () => {
  const today = '2026-12-12'
  const fresh: Progress = { version: 1, day: today, guesses: [], won: false, streak: 0, lastWin: null }

  test.each(['{quebrado', 'null', '[]', '{"version":0}', '{"version":1,"day":"2026-12-12","guesses":"x"}',
    '{"version":1,"day":"2026-12-12","guesses":[9999],"won":false,"streak":0,"lastWin":null}',
  ])('salvo inválido recomeça limpo: %s', (raw) => {
    localStorage.setItem('pokedex:jogo:classico', raw)
    expect(loadProgress('classico', today)).toEqual(fresh)
  })
  test('navegador sem armazenamento não derruba o jogo', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado') })
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('cheio') })
    expect(loadProgress('classico', today)).toEqual(fresh)
    expect(() => saveProgress('classico', fresh)).not.toThrow()
    get.mockRestore(); set.mockRestore()
  })
  test('guarda por modo', () => {
    const p = registerGuess(fresh, 1, 2)
    saveProgress('classico', p)
    expect(loadProgress('classico', today)).toEqual(p)
    expect(loadProgress('silhueta', today)).toEqual(fresh)
  })
  test('vitória ontem e hoje soma, pular um dia volta a 1', () => {
    const yesterday = registerGuess({ ...fresh, day: addDays(-1) }, 6, 6)
    expect(yesterday).toMatchObject({ won: true, streak: 1, lastWin: addDays(-1) })
    saveProgress('classico', yesterday)
    const now = loadProgress('classico', today)
    expect(now).toMatchObject({ day: today, guesses: [], won: false, streak: 1 })
    expect(registerGuess(now, 7, 7).streak).toBe(2)
    const later = loadProgress('classico', addDays(1))
    expect(later.streak).toBe(0)
    expect(registerGuess(later, 7, 7).streak).toBe(1)
  })
  test('palpite repetido ou depois de vencer não conta', () => {
    const one = registerGuess(fresh, 1, 6)
    expect(registerGuess(one, 1, 6)).toBe(one)
    const won = registerGuess(one, 6, 6)
    expect(registerGuess(won, 9, 6)).toBe(won)
  })
})

describe('compartilhar', () => {
  const base: Progress = { version: 1, day: '2026-12-12', guesses: [6, 130], won: true, streak: 3, lastWin: '2026-12-12' }
  test('clássico mostra uma linha por palpite, sem o nome', () => {
    const text = shareText('classico', base, dex, gyarados)
    expect(text).not.toContain(gyarados.name)
    expect(text).not.toContain(charizard.name)
    expect(text).toContain('12/12/2026')
    expect(text).toContain('🟥🟩🟩🟥🔽🔼🔼\n🟩🟩🟩🟩🟩🟩🟩')
  })
  test('outros modos mostram um quadrado por palpite', () => {
    expect(shareText('silhueta', base, dex, gyarados)).toContain('🟥🟩')
  })
})

describe('esconder o nome', () => {
  test.each([
    ['CHARIZARD voa. Charizard cospe fogo', 'Charizard', '??? voa. ??? cospe fogo'],
    ['O Flabebe flutua', 'Flabébé', 'O ??? flutua'],
    ['Nidoran♀ e NIDORAN fogem', 'Nidoran♀', '??? e ??? fogem'],
    ['Kadabra e Abra', 'Abra', 'Kadabra e ???'],
    ['Bandos de Wingulls. Mr. Mime', 'Wingull', 'Bandos de ???. Mr. Mime'],
    ['O Mr. Mime atua', 'Mr. Mime', 'O ??? atua'],
    ['O tipo: Type: Null', 'Type: Null', 'O tipo: ???'],
  ])('%s', (text, name, expected) => expect(maskName(text, name)).toBe(expected))
  test.each(['inglês', 'português'])('nenhuma descrição em %s entrega a resposta', (language) => {
    const portuguese: Record<string, string> = JSON.parse(readFileSync('public/data/descriptions-pt.json', 'utf8'))
    const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    const leaks = dex.filter((p) => new RegExp(`(?<![a-z])${plain(p.name).replace(/[.♀♂]/g, '')}(?![a-z])`).test(plain(maskName(language === 'inglês' ? p.descriptionEn : portuguese[p.id], p.name))))
    expect(leaks.map((p) => p.name)).toEqual([])
  }, 20000)
})

describe('sorteio do modo livre', () => {
  test('passa pelos 1025 sem repetir e depois embaralha de novo', () => {
    sessionStorage.clear()
    const ids = Array.from({ length: 1025 }, () => drawPokemon(dex, 'descricao').id)
    expect(new Set(ids).size).toBe(1025)
    expect(ids).not.toEqual([...ids].sort((a, b) => a - b))
    expect(drawPokemon(dex, 'descricao')).toBeDefined()
  })
  test.each(['{quebrado', '[99999]', '"x"'])('baralho salvo inválido recomeça: %s', (raw) => {
    sessionStorage.setItem('pokedex:baralho:classico', raw)
    expect(dex).toContain(drawPokemon(dex, 'classico'))
  })
})
