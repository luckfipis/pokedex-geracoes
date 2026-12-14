import type { Pokemon } from '../data/types'

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'
const CRIES = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon'
/** Não há imagens próprias dos jogos a partir da geração 7: entra o modelo 3D. */
const MODEL = 'other/home/ID.png'

const ERA_IMAGES: Record<number, string> = {
  1: 'versions/generation-i/red-blue/transparent/ID.png',
  2: 'versions/generation-ii/crystal/animated/ID.gif',
  3: 'versions/generation-iii/emerald/ID.png',
  4: 'versions/generation-iv/platinum/ID.png',
  5: 'versions/generation-v/black-white/animated/ID.gif',
  6: 'versions/generation-vi/x-y/ID.png',
}

/** Imagem do jogo em que o Pokémon estreou. */
export const eraImage = ({ id, generation }: Pokemon) =>
  `${SPRITES}/${(ERA_IMAGES[generation] ?? MODEL).replace('ID', String(id))}`

export type Look = 'epoca' | 'atual'

/** Só há gritos antigos até a geração 5; depois o da estreia já é o atual. */
export const cryUrl = ({ id, generation }: Pokemon, look: Look) =>
  `${CRIES}/${look === 'epoca' && generation <= 5 ? 'legacy' : 'latest'}/${id}.ogg`
