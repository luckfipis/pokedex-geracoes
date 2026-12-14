import type { ReactNode } from 'react'

/** Direcional em cruz: só esquerda e direita funcionam. */
export function Dpad({ previous, next }: { previous: ReactNode; next: ReactNode }) {
  return (
    <div className="dpad">
      <span aria-hidden="true" className="dpad-up" />{previous}<span aria-hidden="true" className="dpad-mid" />{next}<span aria-hidden="true" className="dpad-down" />
    </div>
  )
}
