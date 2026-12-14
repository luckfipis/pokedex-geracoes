import { useId, useState, type KeyboardEvent } from 'react'
import type { Pokemon } from '../../data/types'
import { searchPokemon } from '../../lib/search'

/** Campo com sugestões: setas escolhem, Enter envia a escolhida ou a primeira da lista. */
export function GuessInput({ dex, guessed, onGuess }: { dex: Pokemon[]; guessed: number[]; onGuess: (id: number) => void }) {
  const id = useId()
  const [text, setText] = useState('')
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const matches = text.trim() ? searchPokemon(dex, { text }) : []
  const options = matches.filter((p) => !guessed.includes(p.id)).slice(0, 6)
  const expanded = open && options.length > 0

  const choose = (pokemon: Pokemon) => {
    onGuess(pokemon.id)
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
      <label htmlFor={id}>Seu palpite</label>
      <div className="guess-row">
        <input id={id} type="text" role="combobox" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
          aria-autocomplete="list" aria-expanded={expanded} aria-controls={`${id}-lista`}
          aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined} aria-describedby={`${id}-aviso`}
          value={text} onKeyDown={onKeyDown} onBlur={() => setOpen(false)} onFocus={() => setOpen(true)}
          onChange={(e) => { setText(e.target.value); setActive(-1); setOpen(true) }} />
        <button className="button" type="submit">Enviar</button>
        <ul id={`${id}-lista`} className="guess-options" role="listbox" aria-label="Sugestões" hidden={!expanded}>
          {expanded && options.map((p, i) => (
            // mousedown sem efeito evita perder o foco antes do clique
            <li key={p.id} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onClick={() => choose(p)}>{p.name}</li>
          ))}
        </ul>
      </div>
      <p id={`${id}-aviso`} className="guess-note" role="status">
        {text.trim() && options.length === 0 && (matches.length > 0 ? 'Você já tentou esse Pokémon' : 'Nenhum Pokémon com esse nome')}
      </p>
    </form>
  )
}
