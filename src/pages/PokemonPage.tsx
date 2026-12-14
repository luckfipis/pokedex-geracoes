import { useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Device } from '../components/device/Device'
import { EvolutionLine } from '../components/EvolutionLine'
import { LoadError, Loading } from '../components/LoadError'
import { StatBars } from '../components/StatBars'
import { Tabs } from '../components/Tabs'
import { TypeBadge } from '../components/TypeBadge'
import { loadDescriptions, loadDex } from '../data/load'
import type { Pokemon } from '../data/types'
import { useData } from '../data/useData'
import { readScramble } from '../game/scramble'
import { REGIONS } from '../lib/regions'
import { normalizeName } from '../lib/search'
import { weaknesses } from '../lib/typeChart'
import { readableOn, TYPE_COLORS } from '../lib/typeTheme'
import { useIsMobile } from '../lib/useIsMobile'
import { useSwipe } from '../lib/useSwipe'
import { useTitle } from '../lib/useTitle'
import { NotFound } from './NotFound'

export function PokemonPage() {
  const { slug } = useParams()
  const dex = useData(loadDex)
  const pokemon = dex.status === 'ready' ? dex.data.find((p) => p.slug === slug) : undefined
  // O aparelho só liga na chegada: trocar de Pokémon na mesma região não repete a animação.
  const [visit, setVisit] = useState({ id: 0, generation: 0, boot: true })
  if (pokemon && pokemon.id !== visit.id) {
    setVisit({ id: pokemon.id, generation: pokemon.generation, boot: pokemon.generation !== visit.generation })
  }
  if (dex.status === 'loading') return <Loading what="o Pokémon" />
  if (dex.status === 'error') return <LoadError what="o Pokémon" onRetry={dex.retry} />
  if (!pokemon) return <NotFound title="Pokémon não encontrado" />
  return <Sheet key={pokemon.id} dex={dex.data} pokemon={pokemon} boot={visit.boot} />
}

const decimal = (n: number) => n.toLocaleString('pt-BR')

function Sheet({ dex, pokemon, boot }: { dex: Pokemon[]; pokemon: Pokemon; boot: boolean }) {
  useTitle(`${pokemon.name} | Pokédex`)
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const origin = useLocation().state as { search?: string } | null
  const descriptions = useData(loadDescriptions)
  const translated = descriptions.status === 'ready' ? descriptions.data[pokemon.id] : undefined

  const [first, second = first] = pokemon.types
  const theme = { '--t1': TYPE_COLORS[first], '--t2': TYPE_COLORS[second], '--on-t1': readableOn(TYPE_COLORS[first]) } as CSSProperties
  const ability = pokemon.abilities.length === 1 ? normalizeName(pokemon.abilities[0].name) : undefined
  const weak = weaknesses(pokemon.types, ability)
  const previous = dex[pokemon.id - 2]
  const next = dex[pokemon.id]
  const swipe = useSwipe((step) => {
    const target = step === 1 ? next : previous
    if (target) void navigate(`/pokemon/${target.slug}`, { state: origin })
  })

  const [scramble] = useState(readScramble)
  const description = scramble ? (
    <>
      <p>Descrição escondida até você acertar o modo Descrição.</p>
      <p><Link to={scramble.path}>Voltar ao jogo</Link></p>
    </>
  ) : descriptions.status !== 'loading' && (
    <>
      <p lang={translated ? undefined : 'en'}>{translated ?? pokemon.descriptionEn}</p>
      {!translated && <p className="description-note">Descrição em inglês</p>}
    </>
  )

  const stats = <StatBars stats={pokemon.stats} />
  const weakList = weak.length === 0 ? <p>Nenhum tipo causa dano dobrado.</p> : (
    <ul className="weaknesses">
      {weak.map((w) => <li key={w.type}><TypeBadge type={w.type} /> <b>{decimal(w.multiplier)}×</b></li>)}
    </ul>
  )
  const facts = (
    <dl className="facts">
      <div><dt>Altura</dt><dd>{decimal(pokemon.heightM)} m</dd></div>
      <div><dt>Peso</dt><dd>{decimal(pokemon.weightKg)} kg</dd></div>
      <div><dt>Região</dt><dd>{REGIONS[pokemon.generation - 1].name}</dd></div>
      <div><dt>Habilidades</dt><dd><ul>{pokemon.abilities.map((a) => (
        <li key={a.name}><span>{a.name}</span>{a.hidden && <small> (oculta)</small>}</li>
      ))}</ul></dd></div>
    </dl>
  )
  const evolution = pokemon.evolutions.length > 0
    ? <EvolutionLine dex={dex} evolutions={pokemon.evolutions} currentId={pokemon.id} />
    : <p>{pokemon.name} não evolui.</p>

  if (mobile) {
    return (
      <main className="sheet m-sheet" style={theme}>
        <header className="sheet-hero" {...swipe}>
          <Link className="back" to={`/pokedex${origin?.search ?? ''}`} state={{ back: true }}>Voltar à Pokédex</Link>
          <Device pokemon={pokemon} previous={previous} next={next} boot={boot} description={description} />
        </header>
        <Tabs tabs={[
          { label: 'Atributos', content: stats }, { label: 'Fraquezas', content: weakList },
          { label: 'Ficha', content: facts }, { label: 'Evolução', content: evolution },
        ]} />
      </main>
    )
  }

  return (
    <main className="sheet" style={theme}>
      <header className="sheet-hero">
        <Link className="back" to={`/pokedex${origin?.search ?? ''}`} state={{ back: true }}>Voltar à Pokédex</Link>
        <Device pokemon={pokemon} previous={previous} next={next} boot={boot} description={description} />
      </header>

      <div className="sheet-body">
        <section aria-labelledby="atributos">
          <h2 id="atributos">Atributos</h2>
          {stats}
        </section>
        <div>
          <section aria-labelledby="fraquezas">
            <h2 id="fraquezas">Fraquezas</h2>
            {weakList}
          </section>
          <section aria-labelledby="ficha">
            <h2 id="ficha">Ficha</h2>
            {facts}
          </section>
        </div>
      </div>

      <section className="evolution" aria-labelledby="evolucao">
        <h2 id="evolucao">Evolução</h2>
        {evolution}
      </section>

      <nav className="neighbors" aria-label="Pokémon vizinhos">
        {previous ? <Link to={`/pokemon/${previous.slug}`} state={origin}><span>Anterior</span>{previous.name}</Link> : <span />}
        {next && <Link to={`/pokemon/${next.slug}`} state={origin}><span>Próximo</span>{next.name}</Link>}
      </nav>
    </main>
  )
}
