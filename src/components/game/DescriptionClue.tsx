import type { Pokemon } from '../../data/types'
import { maskName } from '../../game/mask'
import { REGIONS } from '../../lib/regions'
import { TYPE_LABELS } from '../../lib/typeTheme'

export const REGION_AFTER = 3
export const TYPE_AFTER = 6

export function DescriptionClue({ answer, translated, misses }: { answer: Pokemon; translated?: string; misses: number }) {
  return (
    <div className="clue">
      <p className="clue-text" lang={translated ? undefined : 'en'}>{maskName(translated ?? answer.descriptionEn, answer.name)}</p>
      {!translated && <p className="description-note">Descrição em inglês</p>}
      {misses >= REGION_AFTER && <p>{`Região: ${REGIONS[answer.generation - 1].name}`}</p>}
      {misses >= TYPE_AFTER && <p>{`Tipo: ${answer.types.map((t) => TYPE_LABELS[t]).join(' e ')}`}</p>}
    </div>
  )
}
