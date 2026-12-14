import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useIsMobile } from '../lib/useIsMobile'
import { MobilePicker } from './MobilePicker'

export interface Option { id: string; label: string; image: string }

export interface ComboboxProps {
  label: string
  button: string
  /** Texto do botão que abre a busca no celular. */
  trigger: string
  /** Opções para o texto digitado, já na ordem em que devem aparecer. */
  search: (text: string) => Option[]
  /** O que dizer quando nada combina com o texto. */
  emptyNote: (text: string) => string
  onPick: (id: string) => void
  autoFocus?: boolean
}

/** Campo com sugestões: setas escolhem, Enter envia a escolhida ou a primeira da lista. */
function DesktopCombobox({ label, button, search, emptyNote, onPick, autoFocus }: ComboboxProps) {
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const [text, setText] = useState('')
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const options = text.trim() ? search(text) : []
  const expanded = open && options.length > 0

  // Ao abrir, a página desce o bastante para a lista caber inteira na tela.
  useEffect(() => { if (expanded) list.current?.scrollIntoView({ block: 'nearest' }) }, [expanded])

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
      const next = active === -1 && step === -1 ? options.length - 1 : (active + step + options.length) % options.length
      setActive(next)
      list.current?.children[next]?.scrollIntoView({ block: 'nearest' })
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
          onChange={(e) => { list.current?.scrollTo?.(0, 0); setText(e.target.value); setActive(-1); setOpen(true) }} />
        <button className="button" type="submit">{button}</button>
        <ul ref={list} id={`${id}-lista`} className="guess-options" role="listbox" aria-label="Sugestões" hidden={!expanded}
          onMouseDown={(e) => e.preventDefault() /* clicar ou rolar a lista não tira o foco do campo */}>
          {expanded && options.map((option, i) => (
            <li key={option.id} id={`${id}-${i}`} role="option" aria-selected={i === active} onClick={() => choose(option)}>
              <img src={option.image} alt="" width="44" height="44" loading="lazy" />{option.label}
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

export function Combobox(props: ComboboxProps) {
  return useIsMobile() ? <MobilePicker {...props} /> : <DesktopCombobox {...props} />
}
