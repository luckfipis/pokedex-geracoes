import type { ShellProps } from './Device'
import { Dpad } from './Dpad'

/** Portátil deitado: botões dos dois lados de uma tela larga. */
export function Hoenn({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <span className="hoenn-shoulder hoenn-shoulder-left" aria-hidden="true" />
      <span className="hoenn-shoulder hoenn-shoulder-right" aria-hidden="true" />
      <div className="hoenn-body">
        <div className="hoenn-side"><Dpad previous={previous} next={next} /></div>
        <div className="hoenn-glass">
          <div className="hoenn-lcd">
            <div className="hoenn-picture device-screen">{screen}</div>
            <div className="hoenn-info">{title}{types}</div>
            <div className="hoenn-text">{description}{status}</div>
          </div>
        </div>
        <div className="hoenn-side hoenn-right">{sound}{imageSwitch}<span className="hoenn-speaker" aria-hidden="true" /></div>
      </div>
    </>
  )
}
