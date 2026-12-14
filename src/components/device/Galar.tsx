import type { ShellProps } from './Device'

/** Celular: a ficha é um aplicativo, com barra de botões embaixo. */
export function Galar({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <span className="galar-ear galar-ear-left" aria-hidden="true" />
      <span className="galar-ear galar-ear-right" aria-hidden="true" />
      <div className="galar-phone">
        <div className="galar-display">
          <span className="galar-camera" aria-hidden="true" />
          <div className="galar-picture device-screen">{screen}</div>
          <div className="galar-sheet">{imageSwitch}{title}{types}{description}{status}</div>
          <div className="galar-bar">{previous}{sound}{next}</div>
        </div>
      </div>
    </>
  )
}
