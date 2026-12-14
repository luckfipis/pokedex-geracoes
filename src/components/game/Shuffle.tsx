import { useEffect, useState, type CSSProperties } from 'react'
import { thumb } from '../../lib/thumb'

const CARDS = 26
const DURATION = 1900

/** Figurinhas da Pokédex voando e se juntando em um monte, antes de a descrição aparecer. */
export function Shuffle({ total }: { total: number }) {
  const [cards] = useState(() => Array.from({ length: CARDS }, (_, i) => ({
    id: 1 + Math.floor(Math.random() * total),
    x: Math.round(Math.cos(i * 2.4) * (18 + (i % 5) * 7)),
    y: Math.round(Math.sin(i * 2.4) * (14 + (i % 4) * 8)),
    turn: ((i * 67) % 70) - 35,
  })))
  const [done, setDone] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), DURATION)
    return () => clearTimeout(timer)
  }, [])
  if (done) return null
  return (
    <div className="shuffle" aria-hidden="true">
      {cards.map((c, i) => (
        <span key={i} style={{ '--x': `${c.x}vmin`, '--y': `${c.y}vmin`, '--turn': `${c.turn}deg`, '--delay': `${(i % 9) * 0.035}s` } as CSSProperties}>
          <img src={thumb(c.id)} alt="" width="96" height="96" />
        </span>
      ))}
    </div>
  )
}
