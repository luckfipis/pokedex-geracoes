interface Named { name: string }
export interface EvolutionDetail {
  is_default?: boolean
  trigger: Named
  min_level?: number | null
  min_happiness?: number | null
  min_affection?: number | null
  min_steps?: number | null
  item?: Named | null
  held_item?: Named | null
  known_move?: Named | null
  known_move_type?: Named | null
  used_move?: Named | null
  party_species?: Named | null
  party_type?: Named | null
  trade_species?: Named | null
  time_of_day?: string
  gender?: number | null
  relative_physical_stats?: number | null
  needs_overworld_rain?: boolean
  turn_upside_down?: boolean
  needs_multiplayer?: boolean
}

const ITEMS: Record<string, string> = {
  'moon-stone': 'Pedra da Lua', 'thunder-stone': 'Pedra do Trovão', 'fire-stone': 'Pedra do Fogo',
  'leaf-stone': 'Pedra da Folha', 'sun-stone': 'Pedra do Sol', 'water-stone': 'Pedra da Água',
  'ice-stone': 'Pedra de Gelo', 'shiny-stone': 'Pedra Brilhante', 'dusk-stone': 'Pedra do Crepúsculo',
  'dawn-stone': 'Pedra do Amanhecer',
}

const TYPES: Record<string, string> = { fairy: 'Fada', dark: 'Sombrio' }

const TIMES: Record<string, string> = { day: 'de dia', night: 'de noite', 'full-moon': 'na lua cheia', dusk: 'ao entardecer' }

const TRIGGERS: Record<string, string> = {
  trade: 'Troca',
  shed: 'Nível 20, com espaço no time e uma Poké Bola sobrando',
  'three-critical-hits': 'Acertar três golpes críticos na mesma batalha',
  'three-defeated-bisharp': 'Derrotar três Bisharp líderes',
  'recoil-damage': 'Sofrer bastante dano de recuo',
  'take-damage': 'Sofrer dano e passar pelo arco de pedra da Dusty Bowl',
  'meltan-candies': '400 doces de Meltan no Pokémon GO',
  'gimmighoul-coins': 'Juntar 999 moedas de Gimmighoul',
  spin: 'Girar o treinador',
}

export function titleCase(slug: string): string {
  return slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

const itemName = (item: Named) => ITEMS[item.name] ?? titleCase(item.name)

export function evolutionText(d: EvolutionDetail): string {
  const parts: string[] = []
  if (TRIGGERS[d.trigger.name]) parts.push(TRIGGERS[d.trigger.name])
  if (d.min_level) parts.push(`Nível ${d.min_level}`)
  if (d.item) parts.push(itemName(d.item))
  if (d.min_happiness || d.min_affection) parts.push('Amizade alta')
  if (d.used_move) parts.push(`Usar ${titleCase(d.used_move.name)} 20 vezes`)
  if (d.min_steps) parts.push(`Caminhar ${d.min_steps} passos junto`)
  if (parts.length === 0) parts.push('Subir de nível')
  if (d.held_item) parts.push(`segurando ${itemName(d.held_item)}`)
  if (d.trade_species) parts.push(`por um ${titleCase(d.trade_species.name)}`)
  if (d.known_move) parts.push(`sabendo ${titleCase(d.known_move.name)}`)
  if (d.known_move_type) parts.push(`sabendo um golpe do tipo ${TYPES[d.known_move_type.name] ?? titleCase(d.known_move_type.name)}`)
  if (d.party_species) parts.push(`com ${titleCase(d.party_species.name)} no time`)
  if (d.party_type) parts.push(`com um Pokémon do tipo ${TYPES[d.party_type.name] ?? titleCase(d.party_type.name)} no time`)
  if (d.relative_physical_stats === 1) parts.push('com ataque maior que defesa')
  if (d.relative_physical_stats === -1) parts.push('com defesa maior que ataque')
  if (d.relative_physical_stats === 0) parts.push('com ataque igual à defesa')
  if (d.time_of_day) parts.push(TIMES[d.time_of_day] ?? d.time_of_day)
  if (d.gender === 1) parts.push('só fêmeas')
  if (d.gender === 2) parts.push('só machos')
  if (d.needs_overworld_rain) parts.push('com chuva')
  if (d.turn_upside_down) parts.push('com o console de cabeça para baixo')
  if (d.needs_multiplayer) parts.push('jogando em grupo')
  return parts.join(', ')
}
