import type { MetaPokemon } from '../../data/types'
import { typeStyle } from '../../lib/typeTheme'
import { displayName } from '../../team/names'
import { TEAM_SIZE } from '../../team/rules'

/** Os seis espaços do álbum: escolhidos pela pessoa, e os que o site completa. */
export function Slots({ chosen, onRemove }: { chosen: MetaPokemon[]; onRemove: (key: string) => void }) {
  return (
    <ul className="slots" aria-label="Seus escolhidos">
      {chosen.map((p) => (
        <li key={p.key} className="slot-item sticker" style={typeStyle(p.types)}>
          <span className="sticker-art"><img src={p.image} alt="" width="475" height="475" /></span>
          <span className="slot-name">{displayName(p.key)}</span>
          <button type="button" aria-label={`Tirar ${displayName(p.key)}`} onClick={() => onRemove(p.key)}>Tirar</button>
        </li>
      ))}
      {Array.from({ length: TEAM_SIZE - chosen.length }, (_, i) => (
        <li key={`vazio-${i}`} className="slot-item slot-open"><span className="sr-only">Vaga livre</span><span aria-hidden="true">?</span></li>
      ))}
    </ul>
  )
}
