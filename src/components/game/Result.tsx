import { useEffect, useRef, useState, type ReactNode } from 'react'
import { dayKey, msToNextDay } from '../../game/daily'

export function Result({ title, children }: { title: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  // O campo de palpite some ao terminar: o foco vai para o resultado em vez de se perder.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <div className="result">
      <h2 ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </div>
  )
}

export function CopyButton({ label, done, text }: { label: string; done: string; text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }
  return (
    <div className="copy">
      <button type="button" className="button" onClick={copy}>{label}</button>
      <span role="status">{state === 'copied' && done}</span>
      {state === 'failed' && (
        <label className="field"><span>Copie o texto abaixo</span>
          <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  )
}

export function Countdown({ day, onNewDay }: { day: string; onNewDay: () => void }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  if (dayKey(now) !== day) return <button type="button" className="button" onClick={onNewDay}>Jogar o Pokémon de hoje</button>
  const minutes = Math.ceil(msToNextDay(now) / 60_000)
  const hours = Math.floor(minutes / 60)
  return <p>{`Próximo Pokémon em ${hours > 0 ? `${hours}h ` : ''}${minutes % 60}min`}</p>
}
