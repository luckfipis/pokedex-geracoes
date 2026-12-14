import type { ShellProps } from './Device'

/** Lâmina de vidro presa entre duas alças. */
export function Kalos({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <div className="kalos-handle kalos-left">{previous}</div>
      <div className="kalos-glass">
        <div className="kalos-picture device-screen">{screen}</div>
        <div className="kalos-info">{title}{types}{description}{status}<div className="kalos-controls">{sound}{imageSwitch}</div></div>
      </div>
      <div className="kalos-handle kalos-right">{next}</div>
    </>
  )
}
