import { useEffect, useRef, useState } from 'react'
import { INK } from '../../lib/typeTheme'

const COLUMNS = 2
const ROWS = 3
/** Ordem em que as partes aparecem: bordas primeiro, rosto (em geral no alto) por último. */
const REVEAL = [4, 3, 5, 2, 0, 1]

/**
 * Desenha em canvas para o endereço da imagem, que contém o número do Pokémon, nunca ir para a página.
 */
export function Silhouette({ image, misses }: { image: string; misses: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [bitmap, setBitmap] = useState<ImageBitmap | 'error' | null>(null)

  useEffect(() => {
    const abort = new AbortController()
    fetch(image, { signal: abort.signal })
      .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.blob() })
      .then((blob) => createImageBitmap(blob))
      .then((result) => { if (!abort.signal.aborted) setBitmap(result) }, () => { if (!abort.signal.aborted) setBitmap('error') })
    return () => abort.abort()
  }, [image, attempt])

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || !bitmap || bitmap === 'error') return
    const { width, height } = bitmap
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(bitmap, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = INK
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
    const w = width / COLUMNS
    const h = height / ROWS
    for (const part of REVEAL.slice(0, misses)) {
      const x = (part % COLUMNS) * w
      const y = Math.floor(part / COLUMNS) * h
      ctx.drawImage(bitmap, x, y, w, h, x, y, w, h)
    }
  }, [bitmap, misses])

  if (bitmap === 'error') {
    return (
      <div className="slot-message" role="alert">
        <p>A silhueta não carregou.</p>
        <button className="button" onClick={() => { setBitmap(null); setAttempt((n) => n + 1) }}>Tentar de novo</button>
      </div>
    )
  }
  if (!bitmap) return <p className="slot-message" role="status">Carregando a silhueta…</p>
  return <canvas ref={canvas} className="die-cut" width={bitmap.width} height={bitmap.height} role="img" aria-label="Silhueta misteriosa" />
}
