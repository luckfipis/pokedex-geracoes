import type { CSSProperties } from 'react'
import { TYPE_COLORS } from '../../lib/typeTheme'

const COLORS = Object.values(TYPE_COLORS)
const PIECES = 44

/** Chuva de figurinhas em branco, nas cores dos tipos. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: PIECES }, (_, i) => (
        <span key={i} style={{
          '--x': `${(i * 61) % 100}%`, '--drift': `${((i * 37) % 160) - 80}px`, '--turn': `${((i * 97) % 900) - 450}deg`,
          '--delay': `${((i * 29) % 70) / 100}s`, '--time': `${1.6 + ((i * 43) % 100) / 100}s`, '--color': COLORS[i % COLORS.length],
        } as CSSProperties} />
      ))}
    </div>
  )
}

export function SoundToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" className="sound-toggle" aria-label="Som do jogo" aria-pressed={on} onClick={() => onChange(!on)}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor" />
        {on ? <path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}
      </svg>
      <span aria-hidden="true">{on ? 'Som ligado' : 'Som desligado'}</span>
    </button>
  )
}
