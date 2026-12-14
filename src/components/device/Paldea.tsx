import type { ShellProps } from './Device'

/** Celular dentro de uma capa de livro: a ficha está na página, a imagem no aparelho. */
export function Paldea({ screen, title, types, description, previous, next, sound, imageSwitch, status }: ShellProps) {
  return (
    <div className="paldea-cover">
      <div className="paldea-page">{title}{types}{description}{status}</div>
      <span className="paldea-spine" aria-hidden="true" />
      <div className="paldea-phone">
        <div className="paldea-picture device-screen">{screen}</div>
        {imageSwitch}
        <div className="paldea-controls">{previous}{sound}{next}</div>
      </div>
    </div>
  )
}
