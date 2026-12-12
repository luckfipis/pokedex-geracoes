import type { TypeName } from '../data/types'
import { readableOn, TYPE_COLORS, TYPE_LABELS } from '../lib/typeTheme'

export function TypeBadge({ type }: { type: TypeName }) {
  const background = TYPE_COLORS[type]
  return <span className="type-badge" style={{ background, color: readableOn(background) }}>{TYPE_LABELS[type]}</span>
}
