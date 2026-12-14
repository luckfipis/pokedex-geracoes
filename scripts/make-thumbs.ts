import { access, mkdir, readFile } from 'node:fs/promises'
import sharp from 'sharp'
import type { Pokemon } from '../src/data/types'
import { COVER_ART, MENU_ART } from '../src/lib/art'
import { mapLimit } from './http'

// A arte original tem cerca de 150 KB; na lista ela aparece com uns 150 px de largura.
const SIZE = 240
const BIG = new Set([MENU_ART.dex, MENU_ART.game, ...MENU_ART.team, ...COVER_ART])
const dex = JSON.parse(await readFile('public/data/dex.json', 'utf8')) as Pokemon[]
await mkdir('public/thumbs', { recursive: true })
await mkdir('public/art', { recursive: true })

let made = 0
const failed: string[] = []
const jobs = [
  ...dex.map((p) => ({ p, size: SIZE, file: `public/thumbs/${p.id}.webp` })),
  ...dex.filter((p) => BIG.has(p.id)).map((p) => ({ p, size: 475, file: `public/art/${p.id}.webp` })),
]
await mapLimit(jobs, 8, async ({ p, size, file }) => {
  if (await access(file).then(() => true, () => false)) return
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(p.image)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      await sharp(await res.arrayBuffer()).resize(size, size, { fit: 'contain', background: '#0000' }).webp({ quality: 80 }).toFile(file)
      made++
      return
    } catch (error) {
      if (attempt === 3) { failed.push(`${p.id} ${p.name}: ${(error as Error).message}`); return }
    }
  }
})
if (failed.length) throw new Error(`Miniaturas que faltaram:\n${failed.join('\n')}`)
console.log(`${made} miniaturas criadas, ${dex.length} no total`)
