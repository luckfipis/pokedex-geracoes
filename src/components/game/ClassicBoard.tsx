import type { Pokemon } from '../../data/types'
import { ATTRIBUTES, compare, type Attribute, type Hint } from '../../game/compare'
import { REGIONS } from '../../lib/regions'
import { TYPE_LABELS } from '../../lib/typeTheme'
import { PokemonCard } from '../PokemonCard'

const LABELS: Record<Attribute, string> = {
  tipo1: 'Tipo 1', tipo2: 'Tipo 2', geracao: 'Região', cor: 'Cor', estagio: 'Estágio', altura: 'Altura', peso: 'Peso',
}
const COLORS: Record<string, string> = {
  green: 'Verde', red: 'Vermelho', blue: 'Azul', white: 'Branco', brown: 'Marrom',
  yellow: 'Amarelo', purple: 'Roxo', pink: 'Rosa', gray: 'Cinza', black: 'Preto',
}
const HINTS: Record<Hint, string> = { certo: 'Certo', parcial: 'Outra posição', errado: 'Errado', maior: 'Maior', menor: 'Menor' }

const hintText = (attribute: Attribute, hint: Hint) =>
  attribute === 'geracao' && hint === 'maior' ? 'Mais nova' : attribute === 'geracao' && hint === 'menor' ? 'Mais antiga' : HINTS[hint]

const number = (n: number) => n.toLocaleString('pt-BR')

function valueOf(p: Pokemon, attribute: Attribute): string {
  switch (attribute) {
    case 'tipo1': return TYPE_LABELS[p.types[0]]
    case 'tipo2': return p.types[1] ? TYPE_LABELS[p.types[1]] : 'Nenhum'
    case 'geracao': return REGIONS[p.generation - 1].name
    case 'cor': return COLORS[p.color] ?? p.color
    case 'estagio': return `${p.stage}º`
    case 'altura': return `${number(p.heightM)} m`
    case 'peso': return `${number(p.weightKg)} kg`
  }
}

export function ClassicBoard({ guesses, answer }: { guesses: Pokemon[]; answer: Pokemon }) {
  return (
    <ul className="board" aria-label="Palpites">
      {guesses.map((guess) => {
        const hints = compare(guess, answer)
        return (
          <li key={guess.id} className="board-row" aria-label={guess.name}>
            <PokemonCard pokemon={guess} />
            <dl className="hints">
              {ATTRIBUTES.map((a) => (
                <div key={a} className={`hint hint-${hints[a]}`}>
                  <dt>{LABELS[a]}</dt>
                  <dd><strong>{valueOf(guess, a)}</strong><span>{hintText(a, hints[a])}</span></dd>
                </div>
              ))}
            </dl>
          </li>
        )
      })}
    </ul>
  )
}
