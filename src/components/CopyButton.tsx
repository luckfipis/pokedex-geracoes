import { useState } from 'react'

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
