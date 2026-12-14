import { useRef, type TouchEvent } from 'react'

/** Arrastar para o lado: 1 para o próximo, -1 para o anterior. */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart: (e: TouchEvent) => {
      start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.x
      const dy = e.changedTouches[0].clientY - start.current.y
      start.current = null
      // Só conta um gesto bem de lado, para não atrapalhar a rolagem.
      if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) / 2) onSwipe(dx < 0 ? 1 : -1)
    },
  }
}
