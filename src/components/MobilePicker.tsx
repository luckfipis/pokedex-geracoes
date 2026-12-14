import { useState } from 'react'
import type { ComboboxProps, Option } from './Combobox'
import { Sheet } from './Sheet'

/** No celular a escolha ocupa a tela toda: o teclado não cobre a lista. */
export function MobilePicker({ label, trigger, search, emptyNote, onPick }: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const options = text.trim() ? search(text) : []
  const close = () => { setOpen(false); setText('') }
  const choose = (option: Option) => { close(); onPick(option.id) }

  return (
    <>
      <button type="button" className="button picker-open" onClick={() => setOpen(true)}>{trigger}</button>
      {open && (
        <Sheet full label={label} onClose={close}>
          <form className="picker-bar" onSubmit={(e) => { e.preventDefault(); if (options[0]) choose(options[0]) }}>
            <input data-focus type="search" aria-label={label} placeholder="Nome do Pokémon" autoComplete="off" autoCapitalize="none"
              spellCheck={false} enterKeyHint="go" value={text} onChange={(e) => setText(e.target.value)} />
            <button type="button" className="text-button" onClick={close}>Fechar</button>
          </form>
          <p className="picker-note" role="status">
            {!text.trim() ? 'Digite as primeiras letras' : options.length === 0 && emptyNote(text)}
          </p>
          <ul className="picker-list">
            {options.map((option) => (
              <li key={option.id}>
                <button type="button" onClick={() => choose(option)}>
                  <img src={option.image} alt="" width="64" height="64" loading="lazy" />{option.label}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  )
}
