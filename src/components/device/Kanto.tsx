import type { ShellProps } from './Device'

/** De abrir como um livro: à esquerda a câmera e a tela, à direita o leitor de texto. */
export function Kanto({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <>
      <div className="kanto-base">
        <div className="kanto-top" aria-hidden="true">
          <span className="kanto-lens" /><span className="kanto-light" /><span className="kanto-light" /><span className="kanto-light" />
        </div>
        <div className="kanto-bezel">
          <div className="kanto-screen device-screen">{screen}</div>
          <span className="kanto-vents" aria-hidden="true" />
        </div>
        <div className="kanto-controls">
          {sound}
          {imageSwitch}
          <div className="dpad"><span aria-hidden="true" className="dpad-up" />{previous}<span aria-hidden="true" className="dpad-mid" />{next}<span aria-hidden="true" className="dpad-down" /></div>
        </div>
      </div>
      <div className="kanto-hinge" aria-hidden="true" />
      <div className="kanto-lid">
        <div className="kanto-text">{title}{description}{status}</div>
        {types}
      </div>
    </>
  )
}
