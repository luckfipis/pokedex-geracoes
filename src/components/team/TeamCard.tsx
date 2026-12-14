import { useId } from 'react'
import { typeStyle } from '../../lib/typeTheme'
import { displayName } from '../../team/names'
import type { TeamSet } from '../../team/sets'
import { TypeBadge } from '../TypeBadge'

export function TeamCard({ set, reasons, chosen }: { set: TeamSet; reasons: string[]; chosen: boolean }) {
  const id = useId()
  const { pokemon } = set
  return (
    <article className="team-card" style={typeStyle(pokemon.types)} aria-labelledby={id}>
      <div className="team-card-art sticker-art"><img src={pokemon.image} alt="" loading="lazy" width="475" height="475" /></div>
      <div className="team-card-body">
        <h3 id={id}>{displayName(pokemon.key)}</h3>
        {chosen && <p className="team-card-chosen">Escolhido por você</p>}
        <ul className="badges" aria-label="Tipos">{pokemon.types.map((t) => <li key={t}><TypeBadge type={t} /></li>)}</ul>
        <dl className="facts">
          <div><dt>Item</dt><dd>{set.item}</dd></div>
          <div><dt>Habilidade</dt><dd>{set.ability}</dd></div>
          <div><dt>Natureza</dt><dd>{set.nature}</dd></div>
          <div><dt>Pontos</dt><dd>{set.points}</dd></div>
        </dl>
        <h4 id={`${id}-golpes`}>Golpes</h4>
        <ul className="team-moves" aria-labelledby={`${id}-golpes`}>
          {set.moves.map((m) => <li key={m.id}><TypeBadge type={m.type} /> {m.name}</li>)}
        </ul>
        <h4 id={`${id}-porque`}>Por que entrou</h4>
        <ul className="team-reasons" aria-labelledby={`${id}-porque`}>{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
    </article>
  )
}
