import { useId, useState, type KeyboardEvent } from 'react'

export interface Option { id: string; label: string; image: string }

interface Props {
  label: string
  button: string
  /** Opções para o texto digitado, já na ordem em que devem aparecer. */
  search: (text: string) => Option[]
  /** O que dizer quando nada combina com o texto. */
  emptyNote: (text: string) => string
  onPick: (id: string) => void
  autoFocus?: boolean
}

/** Campo com sugestões: setas escolhem, Enter envia a escolhida ou a primeira da lista. */
export function Combobox({ label, button, search, emptyNote, onPick, autoFocus }: Props) {
  const id = useId()
  const [text, setText] = useState('')
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const options = text.trim() ? search(text).slice(0, 6) : []
  const expanded = open && options.length > 0

  const choose = (option: Option) => {
    onPick(option.id)
    setText('')
    setActive(-1)
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); setActive(-1) }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && options.length) {
      e.preventDefault()
      setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i === -1 && step === -1 ? options.length - 1 : (i + step + options.length) % options.length))
    }
  }

  return (
    <form className="guess" onSubmit={(e) => {
      e.preventDefault()
      const picked = options[Math.max(active, 0)]
      if (picked) choose(picked)
    }}>
      <label htmlFor={id}>{label}</label>
      <div className="guess-row">
        <input id={id} type="text" role="combobox" autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus={autoFocus} enterKeyHint="go"
          aria-autocomplete="list" aria-expanded={expanded} aria-controls={`${id}-lista`}
          aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined} aria-describedby={`${id}-aviso`}
          value={text} onKeyDown={onKeyDown} onBlur={() => setOpen(false)} onFocus={() => setOpen(true)}
          onChange={(e) => { setText(e.target.value); setActive(-1); setOpen(true) }} />
        <button className="button" type="submit">{button}</button>
        <ul id={`${id}-lista`} className="guess-options" role="listbox" aria-label="Sugestões" hidden={!expanded}>
          {expanded && options.map((option, i) => (
            // mousedown sem efeito evita perder o foco antes do clique
            <li key={option.id} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onClick={() => choose(option)}>
              <img src={option.image} alt="" width="44" height="44" />{option.label}
            </li>
          ))}
        </ul>
      </div>
      <p id={`${id}-aviso`} className="guess-note" role="status">
        {text.trim() && options.length === 0 && emptyNote(text)}
      </p>
    </form>
  )
}
