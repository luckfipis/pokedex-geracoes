import { memo, startTransition, useEffect, useState } from 'react'
import { DeviceIcon } from '../components/device/DeviceIcon'
import { LoadError, Loading } from '../components/LoadError'
import { PokemonCard } from '../components/PokemonCard'
import { RegionRail } from '../components/RegionRail'
import { TypeFilter } from '../components/TypeFilter'
import { loadDex } from '../data/load'
import type { Pokemon } from '../data/types'
import { useData } from '../data/useData'
import { readScramble } from '../game/scramble'
import { COVER_ART } from '../lib/art'
import { dexNumber } from '../lib/dexNumber'
import { REGIONS } from '../lib/regions'
import { hasOpened, rememberOpened, useReturnToOpened } from '../lib/returnToList'
import { bigArt } from '../lib/thumb'
import { readableOn } from '../lib/typeTheme'
import { useDexFilters } from '../lib/useDexFilters'
import { useIsMobile } from '../lib/useIsMobile'
import { useTitle } from '../lib/useTitle'
import { DexMobile } from './DexMobile'
import { DexScrambled } from './DexScrambled'

export function DexPage() {
  useTitle('Pokédex')
  const dex = useData(loadDex)
  const mobile = useIsMobile()
  const [scramble] = useState(readScramble)
  if (dex.status === 'loading') return <Loading what="a Pokédex" />
  if (dex.status === 'error') return <LoadError what="a Pokédex" onRetry={dex.retry} />
  if (scramble) return <DexScrambled dex={dex.data} scramble={scramble} />
  return mobile ? <DexMobile dex={dex.data} /> : <Album dex={dex.data} />
}

function Album({ dex }: { dex: Pokemon[] }) {
  useReturnToOpened()
  const { text, types, generation, found, filtering, update, toggleType, clear } = useDexFilters(dex)

  return (
    <main onClickCapture={rememberOpened}>
      <header className="cover">
        <div className="cover-text">
          <h1>Pokédex</h1>
          <p>{dex.length.toLocaleString('pt-BR')} Pokémon, de Kanto a Paldea. Escolha uma figurinha para ver a ficha completa.</p>
        </div>
        <div className="cover-art" aria-hidden="true">
          {COVER_ART.map((id) => <img key={id} className="die-cut" src={bigArt(id)} alt="" width="475" height="475" />)}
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
        <TypeFilter chosen={types} onToggle={toggleType} />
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
  const [filled, setFilled] = useState(completedOnce || hasOpened() ? REGIONS.length : 1)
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
