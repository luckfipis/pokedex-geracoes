import type { CSSProperties } from 'react'
import { TYPE_NAMES, type TypeName } from '../data/types'
import { readableOn, TYPE_COLORS, TYPE_LABELS } from '../lib/typeTheme'

export function TypeFilter({ chosen, onToggle }: { chosen: TypeName[]; onToggle: (type: TypeName) => void }) {
  return (
    <div className="type-filter" role="group" aria-label="Tipos (até dois)">
      {TYPE_NAMES.map((type) => (
        <button key={type} type="button" aria-pressed={chosen.includes(type)} onClick={() => onToggle(type)}
          style={{ '--type': TYPE_COLORS[type], '--on-type': readableOn(TYPE_COLORS[type]) } as CSSProperties}>
          {TYPE_LABELS[type]}
        </button>
      ))}
    </div>
  )
}
