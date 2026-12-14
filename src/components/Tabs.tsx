import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

/** A aba escolhida continua a mesma ao passar para outro Pokémon. */
let lastTab = 0

export function Tabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(lastTab)
  const select = (index: number) => { lastTab = index; setActive(index) }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (active + step + tabs.length) % tabs.length
    select(next)
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus()
  }
  return (
    <div className="m-tabs">
      <div ref={list} role="tablist" aria-label="Informações" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button key={t.label} type="button" role="tab" id={`${id}-aba-${i}`} aria-selected={i === active} aria-controls={`${id}-painel`}
            tabIndex={i === active ? 0 : -1} onClick={() => select(i)}>{t.label}</button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-painel`} aria-labelledby={`${id}-aba-${active}`} key={active}>{tabs[active].content}</div>
    </div>
  )
}
