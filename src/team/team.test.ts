import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { TYPE_NAMES, type MetaData, type MetaPokemon, type TypeName } from '../data/types'
import { TYPE_LABELS } from '../lib/typeTheme'
import { buildTeams } from './build'
import { exportTeam } from './export'
import { displayName } from './names'
import { validateLocks } from './rules'
import { affinity, attackMultiplier, scoreTeam, WEIGHTS } from './score'
import { assignSets, moveType, type TeamSet } from './sets'

const meta: MetaData = JSON.parse(readFileSync('scripts/fixtures/meta-2026-11.json', 'utf8'))
const get = (key: string) => meta.pokemon.find((p) => p.key === key)!

function checkLegal(sets: TeamSet[], locks: string[]) {
  const mons = sets.map((s) => s.pokemon)
  expect(mons).toHaveLength(6)
  expect(new Set(mons.map((p) => p.baseSpecies)).size).toBe(6)
  expect(new Set(sets.map((s) => s.item)).size).toBe(6)
  expect(mons.filter((p) => p.isMega).length).toBeLessThanOrEqual(2)
  expect(mons.map((p) => p.key)).toEqual(expect.arrayContaining(locks))
  for (const s of sets) {
    expect(new Set(s.moves.map((m) => m.id)).size).toBe(Math.min(4, s.pokemon.moves.length))
    for (const m of s.moves) expect(s.pokemon.moves).toContain(m)
    expect(s.pokemon.items.map((i) => i.name)).toContain(s.item)
    if (s.pokemon.isMega) expect(s.item).toBe(s.pokemon.items[0].name)
    if (s.item.startsWith('Choice ')) expect(s.moves.map((m) => m.name)).not.toContain('Protect')
    if (s.item === 'Assault Vest') expect(s.moves.every((m) => m.category !== 'Status')).toBe(true)
    expect(s.points).toMatch(/^\d+(\/\d+){5}$/)
  }
}

function randomLocks(count: number): string[][] {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: count }, () => {
    const locks: string[] = []
    const size = 1 + Math.floor(random() * 5)
    while (locks.length < size) {
      const next = [...locks, meta.pokemon[Math.floor(random() * meta.pokemon.length)].key]
      if (validateLocks(next, meta) === null) locks.push(next.at(-1)!)
    }
    return locks
  })
}

describe('escolhas da pessoa', () => {
  test.each([
    [['Garchomp', 'Garchomp-Mega-Z'], 'especie-repetida'],
    [['Sneasler', 'Sneasler'], 'especie-repetida'],
    [['Pikachu-Inexistente'], 'fora-do-formato'],
    [['Salamence-Mega', 'Gengar-Mega', 'Gardevoir-Mega'], 'muitas-megas'],
    [['Sneasler', 'Kingambit', 'Rillaboom', 'Incineroar', 'Garchomp', 'Milotic'], 'limite-de-5'],
    [['Sneasler', 'Salamence-Mega', 'Gengar-Mega'], null],
    [[], null],
  ])('%j → %s', (keys, expected) => expect(validateLocks(keys, meta)).toBe(expected))
  test('buildTeams recusa escolha inválida', () => {
    expect(() => buildTeams(['Pikachu-Inexistente'], meta)).toThrow('fora-do-formato')
  })
})

describe('times', () => {
  const free = buildTeams([], meta)
  test.each([[[]], [['Sneasler']], ...randomLocks(50).map((l) => [l])])('legal com %j', (locks) => {
    const teams = buildTeams(locks, meta)
    expect(teams.length).toBeGreaterThanOrEqual(1)
    for (const team of teams) checkLegal(team.sets, locks)
  })
  test('três opções com pelo menos dois membros diferentes entre si', () => {
    expect(free).toHaveLength(3)
    for (const a of free) for (const b of free) {
      if (a === b) continue
      const keys = new Set(a.sets.map((s) => s.pokemon.key))
      expect(b.sets.filter((s) => !keys.has(s.pokemon.key)).length).toBeGreaterThanOrEqual(2)
    }
  })
  test('com cinco fixos ainda oferece opções, trocando o sexto', () => {
    expect(buildTeams(['Sneasler', 'Kingambit', 'Rillaboom', 'Incineroar', 'Garchomp'], meta)).toHaveLength(3)
  })
  test('parceria melhor que juntar os mais usados', () => {
    const popular: MetaPokemon[] = []
    for (const p of meta.pokemon) {
      if (popular.length < 6 && validateLocks([...popular.slice(-4).map((x) => x.key), p.key], meta) === null
        && !popular.some((x) => x.baseSpecies === p.baseSpecies)) popular.push(p)
    }
    expect(free[0].parts.synergy).toBeGreaterThan(scoreTeam(assignSets(popular)!, meta).parts.synergy)
  })
  test('mesma entrada, mesma saída, em menos de 500 ms', () => {
    const start = performance.now()
    const again = buildTeams([], meta)
    expect(performance.now() - start).toBeLessThan(500)
    expect(again).toEqual(free)
  })
  test('a nota é a soma ponderada das partes, todas de 0 a 1, em ordem', () => {
    for (const { total, parts } of free) {
      const sum = Object.entries(WEIGHTS).reduce((acc, [k, w]) => acc + w * parts[k as keyof typeof parts], 0)
      expect(total).toBeCloseTo(sum, 10)
      for (const v of Object.values(parts)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1) }
    }
    expect(free.map((t) => t.total)).toEqual(free.map((t) => t.total).sort((a, b) => b - a))
  })
})

test.each([
  ['Sneasler', 'Sneasler'], ['Salamence-Mega', 'Mega Salamence'], ['Charizard-Mega-Y', 'Mega Charizard Y'],
  ['Ninetales-Alola', 'Ninetales de Alola'], ['Arcanine-Hisui', 'Arcanine de Hisui'], ['Indeedee-F', 'Indeedee fêmea'],
  ['Meowstic-F-Mega', 'Mega Meowstic fêmea'], ['Tauros-Paldea-Aqua', 'Tauros de Paldea (Aqua)'],
  ['Kommo-o', 'Kommo-o'], ['Rotom-Wash', 'Rotom-Wash'],
])('nome na tela: %s → %s', (key, name) => expect(displayName(key)).toBe(name))
test('nomes na tela não se repetem', () => {
  expect(new Set(meta.pokemon.map((p) => displayName(p.key))).size).toBe(meta.pokemon.length)
})

describe('texto para copiar', () => {
  const team = { sets: assignSets([get('Sneasler'), get('Salamence-Mega'), get('Floette-Mega')])! }
  test('segue o estilo do Showdown', () => {
    expect(exportTeam(team).split('\n\n')[0]).toBe([
      'Sneasler @ White Herb', 'Ability: Unburden', 'Level: 50', 'EVs: 2 HP / 32 Atk / 32 Spe', 'Adamant Nature',
      '- Close Combat', '- Dire Claw', '- Protect', '- Fake Out'].join('\n'))
  })
  test('Mega entra como a espécie com a pedra, sem a habilidade que só existe depois', () => {
    const [, mega, floette] = exportTeam(team).split('\n\n')
    expect(mega).toMatch(/^Salamence @ Salamencite\nLevel: 50/)
    expect(mega).not.toContain('Aerilate')
    expect(floette).toMatch(/^Floette-Eternal @ Floettite/)
  })
})

describe('conjuntos', () => {
  test('semente de terreno só com quem cria o terreno', () => {
    const only = (key: string, item: string) => ({ ...get(key), items: get(key).items.filter((i) => i.name === item || i.name === 'White Herb') })
    const sneasler = { ...only('Sneasler', 'Psychic Seed'), items: [{ id: 'psychicseed', name: 'Psychic Seed', use: 1 }, { id: 'whiteherb', name: 'White Herb', use: 0.1 }] }
    const item = (team: MetaPokemon[]) => assignSets(team)!.find((s) => s.pokemon.key === 'Sneasler')!.item
    expect(item([sneasler, get('Kingambit')])).toBe('White Herb')
    expect(item([sneasler, get('Indeedee-F')])).toBe('Psychic Seed')
  })
  test('habilidade que muda o tipo do golpe conta na cobertura', () => {
    const voice = get('Salamence-Mega').moves.find((m) => m.name === 'Hyper Voice')!
    expect(moveType(voice, 'aerilate')).toBe('flying')
    expect(moveType(voice, 'intimidate')).toBe('normal')
  })
})

describe('dano dobrado', () => {
  const hit = (key: string, move: string, target: TypeName) => {
    const p = get(key)
    return attackMultiplier(p.moves.find((m) => m.name === move)!, p.abilities[0].id, target)
  }
  test('Liquid Voice transforma golpe de som em Água', () => {
    expect(hit('Primarina', 'Hyper Voice', 'ground')).toBe(2)
    expect(hit('Primarina', 'Moonblast', 'ground')).toBe(1)
  })
  test('Freeze-Dry atinge Água', () => expect(hit('Ninetales-Alola', 'Freeze-Dry', 'water')).toBe(2))
  test('dano fixo e nocaute direto não contam como vantagem', () => {
    expect(hit('Espathra', 'Night Shade', 'psychic')).toBe(0)
    expect(hit('Hippowdon', 'Fissure', 'fire')).toBe(0)
    expect(hit('Staraptor', 'Final Gambit', 'normal')).toBe(0)
  })
  test('golpe de força variável continua contando', () => expect(hit('Kingambit', 'Low Kick', 'steel')).toBe(2))
})

test('uso muito baixo não aparece como 0%', () => {
  const rare = meta.pokemon.find((p) => p.usage < 0.0005)!
  expect(buildTeams([rare.key], meta)[0].reasons[rare.key]).toContain('Está em menos de 0,1% dos times do formato.')
})

test('parceria é a razão entre andar junto e o uso geral', () => {
  const [a, b] = [get('Sneasler'), get('Kingambit')]
  expect(affinity(a, b)).toBeCloseTo((a.teammates.Kingambit / b.usage + b.teammates.Sneasler / a.usage) / 2 / 3, 6)
})

test('toda razão corresponde a um dado do próprio time', () => {
  for (const locks of [[], ['Sneasler'], ['Torkoal', 'Hatterene'], ...randomLocks(15)]) {
    for (const team of buildTeams(locks, meta)) {
      const byKey = new Map(team.sets.map((s) => [s.pokemon.key, s]))
      expect(Object.keys(team.reasons).sort()).toEqual([...byKey.keys()].sort())
      for (const [key, reasons] of Object.entries(team.reasons)) {
        const set = byKey.get(key)!
        expect(reasons.length).toBeGreaterThanOrEqual(1)
        for (const reason of reasons) {
          const partner = /^(\d+)% dos times com ele também levam (.+)\.$/.exec(reason)
          const rare = reason === 'Está em menos de 0,1% dos times do formato.'
          const usage = /^Está em ([\d,]+)% dos times do formato\.$/.exec(reason)
          const role = /^Usa (.+) para /.exec(reason)
          const cover = /^Só ele causa dano dobrado em (.+)\.$/.exec(reason)
          const resist = /^Resiste a (.+), que ameaça (\d) membros do time\.$/.exec(reason)
          if (partner) expect(Number(partner[1])).toBeGreaterThanOrEqual(10)
          if (partner) expect(Math.round(set.pokemon.teammates[[...byKey.keys()].find((k) => displayName(k) === partner[2])!] * 100)).toBe(Number(partner[1]))
          else if (rare) expect(set.pokemon.usage).toBeLessThan(0.001)
          else if (usage) expect((set.pokemon.usage * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })).toBe(usage[1])
          else if (role) expect(set.moves.map((m) => m.name)).toContain(role[1])
          else if (cover) {
            for (const label of cover[1].split(/, | e /)) {
              const type = TYPE_NAMES.find((t) => TYPE_LABELS[t] === label)!
              const hitters = team.sets.filter((s) => s.moves.some((m) => attackMultiplier(m, s.pokemon.abilities[0].id, type) >= 2))
              expect(hitters.map((s) => s.pokemon.key)).toEqual([key])
            }
          }
          else if (resist) expect(team.threats.find((t) => TYPE_LABELS[t.type] === resist[1])?.weak).toBe(Number(resist[2]))
          else throw new Error(`razão sem dado: ${reason}`)
        }
      }
    }
  }
})
