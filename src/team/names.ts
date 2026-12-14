const REGIONS: Record<string, string> = { Alola: 'de Alola', Galar: 'de Galar', Hisui: 'de Hisui' }

/** Nome como aparece na tela, a partir do identificador das estatísticas. */
export function displayName(key: string): string {
  const mega = /^(.+)-Mega(?:-([A-Z]))?$/.exec(key)
  if (mega) return `Mega ${displayName(mega[1])}${mega[2] ? ` ${mega[2]}` : ''}`
  const paldea = /^(.+)-Paldea-(.+)$/.exec(key)
  if (paldea) return `${paldea[1]} de Paldea (${paldea[2]})`
  const form = /^(.+)-(F|Alola|Galar|Hisui)$/.exec(key)
  if (form) return `${form[1]} ${form[2] === 'F' ? 'fêmea' : REGIONS[form[2]]}`
  return key
}
