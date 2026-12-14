import type { CSSProperties } from 'react'
import type { TypeName } from '../data/types'

export const INK = '#14194a'
export const PAPER = '#ffffff'

export const TYPE_LABELS: Record<TypeName, string> = {
  normal: 'Normal', fire: 'Fogo', water: 'Água', electric: 'Elétrico', grass: 'Planta', ice: 'Gelo',
  fighting: 'Lutador', poison: 'Venenoso', ground: 'Terra', flying: 'Voador', psychic: 'Psíquico',
  bug: 'Inseto', rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão', dark: 'Sombrio', steel: 'Aço', fairy: 'Fada',
}

export const TYPE_COLORS: Record<TypeName, string> = {
  normal: '#c4c0b4', fire: '#ff7038', water: '#4c9bff', electric: '#ffd426', grass: '#3cc463', ice: '#86e3e8',
  fighting: '#c22f3b', poison: '#8f3abd', ground: '#dba04f', flying: '#a6bfff', psychic: '#ff78a5',
  bug: '#abc92b', rock: '#b59a68', ghost: '#5a4a9c', dragon: '#4637d6', dark: '#3d3548', steel: '#9ab2c0', fairy: '#ffabdf',
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export function readableOn(background: string): string {
  return contrast(background, INK) >= contrast(background, PAPER) ? INK : PAPER
}

/** Cores dos tipos para o fundo em diagonal das figurinhas. */
export const typeStyle = ([first, second = first]: readonly TypeName[]) =>
  ({ '--t1': TYPE_COLORS[first], '--t2': TYPE_COLORS[second] }) as CSSProperties
