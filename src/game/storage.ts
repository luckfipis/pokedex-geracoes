import { previousDay, type Mode } from './daily'

export interface Progress {
  version: 1
  day: string
  guesses: number[]
  won: boolean
  streak: number
  lastWin: string | null
}

const key = (mode: Mode) => `pokedex:jogo:${mode}`
const DAY = /^\d{4}-\d{2}-\d{2}$/

function isProgress(value: unknown): value is Progress {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Record<string, unknown>
  return p.version === 1
    && typeof p.day === 'string' && DAY.test(p.day)
    && Array.isArray(p.guesses) && p.guesses.every((id) => Number.isInteger(id) && id >= 1 && id <= 1025)
    && typeof p.won === 'boolean'
    && Number.isInteger(p.streak) && (p.streak as number) >= 0
    && (p.lastWin === null || (typeof p.lastWin === 'string' && DAY.test(p.lastWin)))
}

function read(mode: Mode): Progress | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(mode)) ?? 'null')
    return isProgress(value) ? value : null
  } catch {
    return null // salvo corrompido ou armazenamento bloqueado: começa do zero
  }
}

export function loadProgress(mode: Mode, today: string): Progress {
  const saved = read(mode)
  if (saved?.day === today) return saved
  const alive = saved?.lastWin === previousDay(today) || saved?.lastWin === today
  return { version: 1, day: today, guesses: [], won: false, streak: alive ? saved!.streak : 0, lastWin: saved?.lastWin ?? null }
}

export function saveProgress(mode: Mode, p: Progress): void {
  try {
    localStorage.setItem(key(mode), JSON.stringify(p))
  } catch {
    // Sem armazenamento o jogo continua, só não guarda o progresso.
  }
}

export function registerGuess(p: Progress, guessId: number, answerId: number): Progress {
  if (p.won || p.guesses.includes(guessId)) return p
  const guesses = [...p.guesses, guessId]
  if (guessId !== answerId) return { ...p, guesses }
  const streak = p.lastWin === previousDay(p.day) ? p.streak + 1 : 1
  return { ...p, guesses, won: true, streak, lastWin: p.day }
}
