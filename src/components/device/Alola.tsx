import type { ShellProps } from './Device'

/** A Pokédex viva: olhos acima da tela, raio na cabeça e braços dos lados. */
export function Alola({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <svg className="alola-head" viewBox="0 0 400 130" aria-hidden="true">
        <path className="alola-bolt" d="M200 2 L232 46 L212 50 L226 92 L174 92 L188 50 L168 46 Z" />
        <path className="alola-brow" d="M30 130 C40 78 110 62 200 62 C290 62 360 78 370 130 Z" />
        <g className="alola-eye"><ellipse cx="118" cy="100" rx="36" ry="23" /><circle cx="122" cy="100" r="15" /><circle cx="128" cy="94" r="5" /></g>
        <g className="alola-eye"><ellipse cx="282" cy="100" rx="36" ry="23" /><circle cx="278" cy="100" r="15" /><circle cx="284" cy="94" r="5" /></g>
      </svg>
      <span className="alola-arm alola-arm-left" aria-hidden="true" />
      <span className="alola-arm alola-arm-right" aria-hidden="true" />
      <div className="alola-body">
        <div className="alola-screen">
          <div className="alola-picture device-screen">{screen}</div>
          <div className="alola-info">{title}{types}{description}{status}</div>
        </div>
        <div className="alola-controls">{previous}{sound}{imageSwitch}{next}</div>
      </div>
    </>
  )
}
