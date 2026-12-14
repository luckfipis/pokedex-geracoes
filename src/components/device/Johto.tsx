import type { ShellProps } from './Device'
import { Dpad } from './Dpad'

/** Portátil de bolso, em pé: imagem e ficha dividem a mesma tela colorida. */
export function Johto({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <div className="johto-body">
      <div className="johto-glass">
        <span className="johto-power" aria-hidden="true" />
        <div className="johto-lcd">
          <div className="johto-picture device-screen">{screen}</div>
          <div className="johto-title">{title}{types}</div>
          <div className="johto-text">{description}{status}</div>
        </div>
      </div>
      <div className="johto-controls">
        <Dpad previous={previous} next={next} />
        {sound}
        {imageSwitch}
        <span className="johto-speaker" aria-hidden="true" />
      </div>
    </div>
  )
}
