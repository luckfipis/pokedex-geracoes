const escape = (c: string) => c.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')

/** Troca o nome por "???", sem ligar para acentos, maiúsculas, plural ou o símbolo de gênero. */
export function maskName(text: string, name: string): string {
  const pattern = [...name.normalize('NFD')]
    .filter((c) => !/[\p{M}♀♂]/u.test(c))
    .map((c) => (/\s/.test(c) ? '\\s+' : c === '.' ? '\\.?' : /['’]/.test(c) ? "['’]" : c === '-' ? '[-‐‑–]' : `${escape(c)}\\p{M}*`))
    .join('')
  const regex = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}s?(?![\\p{L}\\p{N}])[♀♂]?`, 'giu')
  return text.normalize('NFD').replace(regex, '???').normalize('NFC')
}
