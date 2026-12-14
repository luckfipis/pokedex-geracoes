import { useEffect, useState, type MouseEvent } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/** Último Pokémon aberto pela lista e a altura dele na tela. */
let opened: { href: string; top: number } | null = null

export const hasOpened = () => opened !== null

/** Para o `onClickCapture` da lista. Vale para links com `data-entry`. */
export function rememberOpened(e: MouseEvent) {
  const link = (e.target as Element).closest('a[data-entry]')
  if (link) opened = { href: link.getAttribute('href')!, top: link.getBoundingClientRect().top }
}

/** Na volta da ficha, põe o Pokémon aberto no mesmo lugar da tela. */
export function useReturnToOpened() {
  const { state } = useLocation()
  const returning = useNavigationType() === 'POP' || Boolean((state as { back?: boolean } | null)?.back)
  const [target] = useState(returning ? opened : null)
  useEffect(() => {
    if (!target) return
    const link = document.querySelector<HTMLAnchorElement>(`a[data-entry][href="${target.href}"]`)
    if (!link) return
    link.focus({ preventScroll: true })
    // O que está fora da tela só tem a altura estimada: a posição acerta conforme é desenhado.
    let frame = 0
    let tries = 0
    const place = () => {
      if (tries === 0) link.scrollIntoView({ block: 'center' })
      else window.scrollBy(0, link.getBoundingClientRect().top - target.top)
      if (++tries < 6) frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [target])
}
