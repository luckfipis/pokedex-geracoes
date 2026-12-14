import { readFileSync } from 'node:fs'
import type { Pokemon } from '../src/data/types'

const dex = JSON.parse(readFileSync('public/data/dex.json', 'utf8')) as Pokemon[]
const texts = JSON.parse(readFileSync('public/data/descriptions-pt.json', 'utf8')) as Record<string, string>

const problems: string[] = []
for (const p of dex) {
  const text = texts[p.id]
  if (!text?.trim()) problems.push(`${p.id} ${p.name}: falta o texto`)
  else if (text === p.descriptionEn) problems.push(`${p.id} ${p.name}: igual ao inglês`)
  // eslint-disable-next-line no-control-regex
  else if (/[\u0000-\u001f­�]/.test(text)) problems.push(`${p.id} ${p.name}: caractere inválido`)
  else if (/\b(the|its|with|this|from|and)\b/i.test(text)) problems.push(`${p.id} ${p.name}: sobrou inglês`)
  else if (!/[.!?"”]$/.test(text)) problems.push(`${p.id} ${p.name}: termina sem ponto`)
}
const extra = Object.keys(texts).filter((id) => !dex[Number(id) - 1])
problems.push(...extra.map((id) => `${id}: número que não existe`))

console.log(problems.slice(0, 20).join('\n'))
console.log(`${dex.length - problems.length}/${dex.length}`)
if (problems.length) process.exit(1)
