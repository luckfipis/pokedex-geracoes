import type { ShellProps } from './Device'

/** Duas placas finas: a de baixo desliza para fora com a ficha e os botões. */
export function Unova({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <div className="unova-top">
        <div className="unova-screen device-screen">{screen}</div>
        <div className="unova-strip">{title}{types}</div>
      </div>
      <div className="unova-slide">
        {description}
        {status}
        <div className="unova-controls">{previous}{sound}{imageSwitch}{next}</div>
      </div>
    </>
  )
}
