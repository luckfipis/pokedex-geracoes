import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const CACHE = '.cache'

/** Baixa um texto com cache em disco e até 3 tentativas. Resposta que não passa em `check` não é guardada. */
interface Options { fresh?: boolean; check?: (text: string) => unknown }

export async function fetchText(url: string, { fresh = false, check = () => {} }: Options = {}): Promise<string> {
  const file = `${CACHE}/${createHash('sha1').update(url).digest('hex')}.json`
  if (!fresh) {
    try {
      return await readFile(file, 'utf8')
    } catch { /* ainda não está no cache */ }
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      check(text)
      await mkdir(CACHE, { recursive: true })
      await writeFile(file, text)
      return text
    } catch (error) {
      if (attempt === 3) throw new Error(`Falha ao baixar ${url}: ${(error as Error).message}`)
      await new Promise((r) => setTimeout(r, attempt * 1000))
    }
  }
}

export async function fetchJson<T>(url: string, options: Pick<Options, 'fresh'> = {}): Promise<T> {
  return JSON.parse(await fetchText(url, { ...options, check: JSON.parse })) as T
}

export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0
  await Promise.all(Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i])
    }
  }))
  return results
}
