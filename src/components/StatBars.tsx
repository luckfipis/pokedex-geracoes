import type { Stats } from '../data/types'

const LABELS: [keyof Stats, string][] = [
  ['hp', 'PS'], ['atk', 'Ataque'], ['def', 'Defesa'], ['spa', 'Ataque especial'], ['spd', 'Defesa especial'], ['spe', 'Velocidade'],
]
const MAX = 255

export function StatBars({ stats }: { stats: Stats }) {
  const total = Object.values(stats).reduce((a, b) => a + b, 0)
  return (
    <dl className="stats">
      {LABELS.map(([key, label]) => (
        <div className="stat" key={key}>
          <dt>{label}</dt>
          <dd><span className="stat-value">{stats[key]}</span>
            <span className="stat-track" aria-hidden="true"><span style={{ width: `${(stats[key] / MAX) * 100}%` }} /></span></dd>
        </div>
      ))}
      <div className="stat"><dt>Total</dt><dd><span className="stat-value">{total}</span></dd></div>
    </dl>
  )
}
