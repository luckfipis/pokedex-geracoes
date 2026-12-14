import type { Pokemon } from '../data/types'

export type Mode = 'classico' | 'silhueta' | 'descricao'

const DAY_MS = 86_400_000
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

const brasilia = (now: Date) =>
  Object.fromEntries(clock.formatToParts(now).map((p) => [p.type, p.value])) as Record<Intl.DateTimeFormatPartTypes, string>

/** AAAA-MM-DD no horário de Brasília, para o Pokémon do dia virar ao mesmo tempo para todos. */
export function dayKey(now: Date): string {
  const { year, month, day } = brasilia(now)
  return `${year}-${month}-${day}`
}

export function msToNextDay(now: Date): number {
  const { hour, minute, second } = brasilia(now)
  return DAY_MS - (Number(hour) * 3600 + Number(minute) * 60 + Number(second)) * 1000 - now.getMilliseconds()
}

export const previousDay = (day: string) => new Date(Date.parse(day) - DAY_MS).toISOString().slice(0, 10)

const SEEDS: Record<Mode, number> = { classico: 151, silhueta: 251, descricao: 386 }

/** Gerador com semente (mulberry32): o mesmo sorteio em qualquer aparelho. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function dailyPokemon(list: Pokemon[], mode: Mode, day: string): Pokemon {
  const random = seeded(SEEDS[mode])
  const order = list.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const dayNumber = Date.parse(day) / DAY_MS
  return list[order[dayNumber % order.length]]
}
