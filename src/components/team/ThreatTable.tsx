import type { Threat } from '../../team/explain'
import { TypeBadge } from '../TypeBadge'

export function ThreatTable({ threats }: { threats: Threat[] }) {
  return (
    <section aria-labelledby="ameacas">
      <h2 id="ameacas">Pontos fracos do time</h2>
      {threats.length === 0 ? <p>Nenhum tipo atinge dois ou mais membros com vantagem.</p> : (
        <table className="threats" aria-labelledby="ameacas">
          <thead><tr><th scope="col">Golpes do tipo</th><th scope="col">Fracos</th><th scope="col">Resistem</th></tr></thead>
          <tbody>
            {threats.slice(0, 6).map((t) => (
              <tr key={t.type}><th scope="row"><TypeBadge type={t.type} /></th><td>{t.weak}</td><td>{t.resist}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
