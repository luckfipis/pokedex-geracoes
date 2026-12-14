import type { Pokemon } from '../../data/types'
import { maskName } from '../../game/mask'
import { REGIONS } from '../../lib/regions'
import { TYPE_LABELS } from '../../lib/typeTheme'

export function DescriptionClue({ answer, translated, misses, hints }: { answer: Pokemon; translated?: string; misses: number; hints: { region: number; type: number } }) {
  return (
    <div className="clue">
      <p className="clue-text" lang={translated ? undefined : 'en'}>{maskName(translated ?? answer.descriptionEn, answer.name)}</p>
      {!translated && <p className="description-note">Descrição em inglês</p>}
      {misses >= hints.region && <p>{`Região: ${REGIONS[answer.generation - 1].name}`}</p>}
      {misses >= hints.type && <p>{`Tipo: ${answer.types.map((t) => TYPE_LABELS[t]).join(' e ')}`}</p>}
    </div>
  )
}
