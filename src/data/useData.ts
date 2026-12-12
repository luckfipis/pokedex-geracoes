import { useCallback, useEffect, useState } from 'react'

export type Loaded<T> =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; data: T }

/** `load` precisa ser uma função estável (as de load.ts são). */
export function useData<T>(load: () => Promise<T>): Loaded<T> {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ data: T } | 'error' | null>(null)
  const retry = useCallback(() => { setResult(null); setAttempt((n) => n + 1) }, [])
  useEffect(() => {
    let active = true
    load().then((data) => active && setResult({ data }), () => active && setResult('error'))
    return () => { active = false }
  }, [load, attempt])
  if (result === null) return { status: 'loading' }
  if (result === 'error') return { status: 'error', retry }
  return { status: 'ready', data: result.data }
}
