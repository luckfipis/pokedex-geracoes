import type { ScoreParts } from '../../team/score'
import { WEIGHTS } from '../../team/score'

const PARTS: [keyof ScoreParts, string, string][] = [
  ['synergy', 'Parceria', 'Quanto esses Pokémon costumam andar juntos'],
  ['usage', 'Uso', 'Quanto cada um aparece no formato'],
  ['coverage', 'Ataque', 'Tipos que o time atinge com dano dobrado'],
  ['defense', 'Defesa', 'Equilíbrio entre fraquezas e resistências'],
  ['roles', 'Funções', 'Fake Out, velocidade, apoio e proteção'],
]
const percent = (n: number) => Math.round(n * 100)

export function ScoreBreakdown({ total, parts }: { total: number; parts: ScoreParts }) {
  return (
    <section aria-labelledby="nota">
      <h2 id="nota">Nota do time</h2>
      <p className="score-total"><strong>{percent(total)}</strong> de 100</p>
      <dl className="score">
        {PARTS.map(([key, label, help]) => (
          <div key={key} className="score-part">
            <dt>{label} <small>vale {percent(WEIGHTS[key])}%</small></dt>
            <dd>
              <span className="stat-value">{percent(parts[key])}</span>
              <span className="stat-track" aria-hidden="true"><span style={{ width: `${percent(parts[key])}%` }} /></span>
              <small>{help}</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
