import { access, mkdir, readFile } from 'node:fs/promises'
import sharp from 'sharp'
import type { Pokemon } from '../src/data/types'
import { mapLimit } from './http'

// A arte original tem cerca de 150 KB; na lista ela aparece com uns 150 px de largura.
const SIZE = 240
const dex = JSON.parse(await readFile('public/data/dex.json', 'utf8')) as Pokemon[]
await mkdir('public/thumbs', { recursive: true })

let made = 0
const failed: string[] = []
await mapLimit(dex, 8, async (p) => {
  const file = `public/thumbs/${p.id}.webp`
  if (await access(file).then(() => true, () => false)) return
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(p.image)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      await sharp(await res.arrayBuffer()).resize(SIZE, SIZE, { fit: 'contain', background: '#0000' }).webp({ quality: 80 }).toFile(file)
      made++
      return
    } catch (error) {
      if (attempt === 3) { failed.push(`${p.id} ${p.name}: ${(error as Error).message}`); return }
    }
  }
})
if (failed.length) throw new Error(`Miniaturas que faltaram:\n${failed.join('\n')}`)
console.log(`${made} miniaturas criadas, ${dex.length} no total`)
