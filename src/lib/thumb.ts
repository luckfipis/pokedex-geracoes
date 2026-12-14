/** Miniatura local de 240 px, bem mais leve que a arte original. */
export const thumb = (id: number) => `${import.meta.env.BASE_URL}thumbs/${id}.webp`

/** Arte grande em versão leve, só para os Pokémon de art.ts. */
export const bigArt = (id: number) => `${import.meta.env.BASE_URL}art/${id}.webp`
