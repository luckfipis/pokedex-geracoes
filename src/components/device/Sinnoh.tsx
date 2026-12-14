import type { ShellProps } from './Device'

/** Portátil de duas telas: imagem em cima, ficha na tela de toque. */
export function Sinnoh({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <div className="sinnoh-top">
        <span className="sinnoh-speaker" aria-hidden="true" />
        <div className="sinnoh-screen device-screen">{screen}</div>
        <span className="sinnoh-speaker" aria-hidden="true" />
      </div>
      <div className="sinnoh-hinge" aria-hidden="true"><span /><span /><span /></div>
      <div className="sinnoh-bottom">
        <div className="dpad"><span aria-hidden="true" className="dpad-up" />{previous}<span aria-hidden="true" className="dpad-mid" />{next}<span aria-hidden="true" className="dpad-down" /></div>
        <div className="sinnoh-touch">
          <div className="sinnoh-title">{title}</div>
          {types}
          {description}
          {status}
          {imageSwitch}
        </div>
        {sound}
      </div>
    </>
  )
}
