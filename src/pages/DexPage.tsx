import { memo, startTransition, useDeferredValue, useEffect, useMemo, useState, type CSSProperties, type MouseEvent } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import { DeviceIcon } from '../components/device/DeviceIcon'
import { LoadError, Loading } from '../components/LoadError'
import { PokemonCard } from '../components/PokemonCard'
import { RegionRail } from '../components/RegionRail'
import { loadDex } from '../data/load'
import { TYPE_NAMES, type Pokemon, type TypeName } from '../data/types'
import { useData } from '../data/useData'
import { dexNumber } from '../lib/dexNumber'
import { REGIONS } from '../lib/regions'
import { searchPokemon } from '../lib/search'
import { readableOn, TYPE_COLORS, TYPE_LABELS } from '../lib/typeTheme'
import { useTitle } from '../lib/useTitle'

const COVER = [94, 384, 448] // Gengar, Rayquaza e Lucario na capa

export function DexPage() {
  useTitle('Pokédex')
  const dex = useData(loadDex)
  if (dex.status === 'loading') return <Loading what="a Pokédex" />
  if (dex.status === 'error') return <LoadError what="a Pokédex" onRetry={dex.retry} />
  return <Album dex={dex.data} />
}

/** Última figurinha aberta e a altura dela na tela. */
let opened: { href: string; top: number } | null = null

function rememberSticker(e: MouseEvent) {
  const link = (e.target as Element).closest('a.sticker')
  if (!link) return
  opened = { href: link.getAttribute('href')!, top: link.getBoundingClientRect().top }
  completedOnce = true // na volta, a região dela precisa já estar na página
}

/** Na volta da ficha, põe a figurinha aberta no mesmo lugar da tela. */
function useReturnToSticker() {
  const { state } = useLocation()
  const returning = useNavigationType() === 'POP' || Boolean((state as { back?: boolean } | null)?.back)
  const [target] = useState(returning ? opened : null)
  useEffect(() => {
    if (!target) return
    const link = document.querySelector<HTMLAnchorElement>(`a.sticker[href="${target.href}"]`)
    if (!link) return
    link.focus({ preventScroll: true })
    // As regiões fora da tela só têm a altura estimada: a posição acerta conforme elas são desenhadas.
    let frame = 0
    let tries = 0
    const place = () => {
      if (tries === 0) link.scrollIntoView({ block: 'center' })
      else window.scrollBy(0, link.getBoundingClientRect().top - target.top)
      if (++tries < 6) frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [target])
}

function Album({ dex }: { dex: Pokemon[] }) {
  useReturnToSticker()
  const [params, setParams] = useSearchParams()
  const text = params.get('q') ?? ''
  const types = params.getAll('tipo').filter((t): t is TypeName => (TYPE_NAMES as readonly string[]).includes(t))
  const generation = Number(params.get('geracao')) || undefined

  const update = (change: (next: URLSearchParams) => void) =>
    setParams((current) => { const next = new URLSearchParams(current); change(next); return next }, { replace: true })

  const toggleType = (type: TypeName) => update((next) => {
    // Nenhum Pokémon tem três tipos: o terceiro escolhido substitui o mais antigo.
    const chosen = types.includes(type) ? types.filter((t) => t !== type) : [...types, type].slice(-2)
    next.delete('tipo')
    chosen.forEach((t) => next.append('tipo', t))
  })

  const clear = () => setParams({}, { replace: true })
  const query = useDeferredValue(params)
  const found = useMemo(() => searchPokemon(dex, {
    text: query.get('q') ?? '',
    types: query.getAll('tipo') as TypeName[],
    generation: Number(query.get('geracao')) || undefined,
  }), [dex, query])
  const filtering = Boolean(text || types.length || generation)

  return (
    <main onClickCapture={rememberSticker}>
      <header className="cover">
        <div className="cover-text">
          <h1>Pokédex</h1>
          <p>{dex.length.toLocaleString('pt-BR')} Pokémon, de Kanto a Paldea. Escolha uma figurinha para ver a ficha completa.</p>
        </div>
        <div className="cover-art" aria-hidden="true">
          {COVER.map((id) => <img key={id} className="die-cut" src={dex[id - 1].image} alt="" width="475" height="475" />)}
        </div>
      </header>

      <section className="filters" aria-label="Filtros">
        <label className="field">
          <span>Nome ou número</span>
          <input type="search" value={text} placeholder="Ex.: Gengar ou 94" autoComplete="off"
            onChange={(e) => update((next) => { if (e.target.value) next.set('q', e.target.value); else next.delete('q') })} />
        </label>
        <label className="field">
          <span>Região</span>
          <select value={generation ?? ''}
            onChange={(e) => update((next) => { if (e.target.value) next.set('geracao', e.target.value); else next.delete('geracao') })}>
            <option value="">Todas</option>
            {REGIONS.map((r) => <option key={r.generation} value={r.generation}>{r.name}</option>)}
          </select>
        </label>
        <div className="type-filter" role="group" aria-label="Tipos (até dois)">
          {TYPE_NAMES.map((type) => (
            <button key={type} type="button" aria-pressed={types.includes(type)} onClick={() => toggleType(type)}
              style={{ '--type': TYPE_COLORS[type], '--on-type': readableOn(TYPE_COLORS[type]) } as CSSProperties}>
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
        {filtering && found.length > 0 && (
          <p className="filter-result" role="status">
            {found.length === 1 ? '1 Pokémon encontrado' : `${found.length} Pokémon encontrados`}
            <button type="button" className="text-button" onClick={clear}>Limpar</button>
          </p>
        )}
      </section>

      {!filtering && <RegionRail />}

      {found.length === 0 ? (
        <div className="notice" role="status">
          <h2>Nenhum Pokémon com esses filtros</h2>
          <p>Confira o nome ou tire um dos tipos.</p>
          <button className="button" onClick={clear}>Limpar filtros</button>
        </div>
      ) : <Regions dex={dex} found={found} />}
    </main>
  )
}

/** Depois da primeira visita a lista já vem inteira, para o "voltar" cair no mesmo ponto. */
let completedOnce = false

/**
 * Kanto aparece primeiro e as outras regiões entram uma a uma, para não travar celulares lentos.
 * Memorizada: digitar na busca não redesenha as 1025 figurinhas a cada tecla.
 */
const Regions = memo(function Regions({ dex, found }: { dex: Pokemon[]; found: Pokemon[] }) {
  const [filled, setFilled] = useState(completedOnce ? REGIONS.length : 1)
  useEffect(() => {
    if (filled >= REGIONS.length) { completedOnce = true; return }
    const timer = setTimeout(() => startTransition(() => setFilled((n) => n + 1)), 30)
    return () => clearTimeout(timer)
  }, [filled])
  const filtered = found.length < dex.length

  return REGIONS.map((region, i) => {
    const list = found.filter((p) => p.generation === region.generation)
    if (list.length === 0) return null
    const all = dex.filter((p) => p.generation === region.generation)
    return (
      <section key={region.generation} className={`region pattern-${region.generation}`} aria-labelledby={`regiao-${region.generation}`}
        style={{ backgroundColor: region.color, color: readableOn(region.color) }}>
        <div className="region-head">
          <DeviceIcon generation={region.generation} />
          <h2 id={`regiao-${region.generation}`} tabIndex={-1}>{region.name}</h2>
          <p>Do {dexNumber(all[0].id)} ao {dexNumber(all.at(-1)!.id)}</p>
        </div>
        <div className="sticker-grid">{(filtered || i < filled) && list.map((p) => <PokemonCard key={p.id} pokemon={p} />)}</div>
      </section>
    )
  })
})
