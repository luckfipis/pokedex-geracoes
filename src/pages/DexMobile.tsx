import { startTransition, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { DeviceIcon } from '../components/device/DeviceIcon'
import { Sheet } from '../components/Sheet'
import { TypeFilter } from '../components/TypeFilter'
import type { Pokemon } from '../data/types'
import { dexNumber } from '../lib/dexNumber'
import { REGIONS } from '../lib/regions'
import { hasOpened, rememberOpened, useReturnToOpened } from '../lib/returnToList'
import { thumb } from '../lib/thumb'
import { readableOn, TYPE_COLORS, TYPE_LABELS, typeStyle } from '../lib/typeTheme'
import { useDexFilters } from '../lib/useDexFilters'

const PLAIN = '#2438c9'
/** Linhas da primeira pintura: o que cabe na tela e um pouco mais. */
const FIRST_ROWS = 14

/** Lista de celular: uma região por vez, em faixas, com a busca sempre à mão. */
export function DexMobile({ dex }: { dex: Pokemon[] }) {
  const { text, types, generation, found, filtering, update, toggleType, clear } = useDexFilters(dex)
  const [sheet, setSheet] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  // Sem busca nem filtro, começa por Kanto em vez de despejar os 1025.
  const region = generation ?? (filtering ? undefined : 1)
  const shown = filtering ? found : found.filter((p) => p.generation === 1)
  const theme = region ? REGIONS[region - 1] : undefined
  const color = theme?.color ?? PLAIN

  const [complete, setComplete] = useState(hasOpened)
  useEffect(() => startTransition(() => setComplete(true)), [])

  useReturnToOpened()
  useEffect(() => {
    const button = strip.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (button && strip.current) strip.current.scrollLeft = button.offsetLeft - (strip.current.clientWidth - button.offsetWidth) / 2
  }, [region])

  const openRegion = (next: number) => {
    update((params) => { params.delete('q'); params.set('geracao', String(next)) })
    window.scrollTo(0, 0)
  }
  // A busca vale para todas as regiões.
  const changeText = (value: string) => update((params) => {
    params.delete('geracao')
    if (value) params.set('q', value); else params.delete('q')
  })

  return (
    <main className="m-dex" onClickCapture={rememberOpened}>
      <header className={theme ? `m-dex-top region pattern-${theme.generation}` : 'm-dex-top'} style={{ backgroundColor: color, color: readableOn(color) }}>
        <h1>{theme?.name ?? 'Pokédex'}</h1>
        <p role="status">{shown.length} Pokémon</p>
      </header>
      <div className="m-dex-bar">
        <div className="m-search">
          <input type="search" aria-label="Nome ou número" placeholder="Nome ou número" autoComplete="off" value={text}
            onChange={(e) => changeText(e.target.value)} />
          <button type="button" className="m-filter" aria-label="Filtrar por tipo" onClick={() => setSheet(true)}>
            Tipos{types.length > 0 && <b>{types.length}</b>}
          </button>
        </div>
        <div className="m-regions" ref={strip} role="group" aria-label="Região">
          {REGIONS.map((r) => (
            <button key={r.generation} type="button" aria-label={r.name} aria-pressed={r.generation === region} onClick={() => openRegion(r.generation)}>
              <DeviceIcon generation={r.generation} />
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="notice">
          <h2>Nenhum Pokémon com esses filtros</h2>
          <p>Confira o nome ou tire um dos tipos.</p>
          <button type="button" className="button" onClick={clear}>Limpar filtros</button>
        </div>
      ) : <ul className="m-rows">{(complete ? shown : shown.slice(0, FIRST_ROWS)).map((p) => <Row key={p.id} pokemon={p} />)}</ul>}

      {sheet && (
        <Sheet label="Filtrar por tipo" onClose={() => setSheet(false)}>
          <h2>Filtrar por tipo</h2>
          <p>Escolha até dois.</p>
          <TypeFilter chosen={types} onToggle={toggleType} />
          <div className="sheet-actions">
            {types.length > 0 && <button type="button" className="text-button" onClick={() => update((params) => params.delete('tipo'))}>Limpar</button>}
            <button type="button" className="button" onClick={() => setSheet(false)}>{`Ver ${shown.length} Pokémon`}</button>
          </div>
        </Sheet>
      )}
    </main>
  )
}

function Row({ pokemon }: { pokemon: Pokemon }) {
  const { search } = useLocation()
  return (
    <li>
      <Link className="m-row" data-entry to={`/pokemon/${pokemon.slug}`} state={{ search }}
        style={{ ...typeStyle(pokemon.types), color: readableOn(TYPE_COLORS[pokemon.types[0]]) }}>
        <span className="m-row-number">{dexNumber(pokemon.id)}</span>
        <span className="m-row-name">{pokemon.name}</span>
        <span className="m-row-types">{pokemon.types.map((t) => TYPE_LABELS[t]).join(' e ')}</span>
        <img src={thumb(pokemon.id)} alt="" loading="lazy" decoding="async" width="240" height="240" />
      </Link>
    </li>
  )
}
