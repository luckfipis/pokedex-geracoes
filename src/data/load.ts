import type { MetaData, Pokemon } from './types'

const cache = new Map<string, Promise<unknown>>()

function loadJson<T>(file: string): Promise<T> {
  let pending = cache.get(file) as Promise<T> | undefined
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}data/${file}`).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${file}`)
      return res.json() as Promise<T>
    })
    cache.set(file, pending)
    pending.catch(() => cache.delete(file)) // uma falha não fica guardada
  }
  return pending
}

export const clearDataCache = () => cache.clear()
export const loadDex = () => loadJson<Pokemon[]>('dex.json')
export const loadDescriptions = () => loadJson<Record<number, string>>('descriptions-pt.json')
export const loadMeta = () => loadJson<MetaData>('meta-doubles.json')
