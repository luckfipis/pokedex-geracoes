import type { Pokemon, TypeName } from '../data/types'

export interface DexQuery { text?: string; types?: TypeName[]; generation?: number }

export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/♀/g, 'f')
    .replace(/♂/g, 'm')
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
}

export function searchPokemon(list: Pokemon[], q: DexQuery): Pokemon[] {
  const filtered = list.filter((p) =>
    (!q.generation || p.generation === q.generation) && (q.types ?? []).every((t) => p.types.includes(t)))
  const raw = q.text?.trim()
  if (!raw) return filtered

  if (/^#?\d+$/.test(raw)) {
    const digits = raw.replace(/\D/g, '')
    const exact = filtered.filter((p) => p.id === Number(digits))
    if (raw.startsWith('#') || digits.startsWith('0')) return exact
    return [...exact, ...filtered.filter((p) => p.id !== Number(digits) && String(p.id).startsWith(digits))]
  }

  const text = normalizeName(raw)
  if (!text) return []
  const rank = (name: string) => (name === text ? 0 : name.startsWith(text) ? 1 : 2)
  return filtered
    .map((p) => ({ p, name: normalizeName(p.name) }))
    .filter((x) => x.name.includes(text))
    .sort((a, b) => rank(a.name) - rank(b.name))
    .map((x) => x.p)
}
