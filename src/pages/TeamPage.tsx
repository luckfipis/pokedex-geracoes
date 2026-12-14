import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Combobox } from '../components/Combobox'
import { CopyButton } from '../components/CopyButton'
import { LoadError, Loading } from '../components/LoadError'
import { ScoreBreakdown } from '../components/team/ScoreBreakdown'
import { Slots } from '../components/team/Slots'
import { TeamCard } from '../components/team/TeamCard'
import { ThreatTable } from '../components/team/ThreatTable'
import { loadDex, loadMeta } from '../data/load'
import type { MetaData, MetaPokemon, Pokemon } from '../data/types'
import { useData } from '../data/useData'
import { normalizeName, searchPokemon } from '../lib/search'
import { thumb } from '../lib/thumb'
import { useTitle } from '../lib/useTitle'
import { buildTeams, type Team } from '../team/build'
import { exportTeam } from '../team/export'
import { displayName } from '../team/names'
import { TEAM_SIZE, validateLocks, type LockError } from '../team/rules'

const FORMATS: Record<string, string> = { gen9championsvgc2026regmc: 'Champions VGC 2026, regulamento M-C' }
const NOT_IN_FORMAT = 'fora:'

const lockMessage = (error: LockError, name: string): string => ({
  'fora-do-formato': `${name} não aparece neste formato. Escolha outro Pokémon.`,
  'especie-repetida': `${name} já está no time, nessa ou em outra forma. O formato só aceita um de cada espécie.`,
  'muitas-megas': `Use no máximo duas Megas: só uma Mega Evolução acontece por batalha.`,
  'limite-de-5': 'Escolha até cinco Pokémon. O sexto fica por conta do site.',
})[error]

export function TeamPage() {
  useTitle('Times de duplas | Pokédex')
  const meta = useData(loadMeta)
  const dex = useData(loadDex) // só para avisar quando o Pokémon existe, mas não está no formato
  if (meta.status === 'loading') return <Loading what="as estatísticas" />
  if (meta.status === 'error') return <LoadError what="as estatísticas" onRetry={meta.retry} />
  return <Builder meta={meta.data} dex={dex.status === 'ready' ? dex.data : []} />
}

function Builder({ meta, dex }: { meta: MetaData; dex: Pokemon[] }) {
  const [params, setParams] = useSearchParams()
  const [refused, setRefused] = useState('')
  const [built, setBuilt] = useState(false)
  const query = params.getAll('com').join('\n')
  const keys = useMemo(() => (query ? query.split('\n') : []), [query])

  const urlError = validateLocks(keys, meta)
  const chosen = keys.flatMap((key, i) => (keys.indexOf(key) === i ? meta.pokemon.filter((p) => p.key === key) : []))
  const message = refused || (urlError && lockMessage(urlError, urlError === 'fora-do-formato'
    ? displayName(keys.find((k) => !meta.pokemon.some((p) => p.key === k))!) : 'Um dos escolhidos'))
  const teams = useMemo(() => (built && !urlError ? buildTeams(keys, meta) : []), [built, urlError, keys, meta])

  const form = useRef<HTMLDivElement>(null)
  const [removals, setRemovals] = useState(0)
  // O botão "Tirar" some junto com a figurinha: o foco volta para o campo em vez de se perder.
  useEffect(() => { if (removals > 0) form.current?.querySelector<HTMLElement>('input, button')?.focus() }, [removals])

  const setKeys = (next: string[]) => { setRefused(''); setParams(next.map((k): [string, string] => ['com', k]), { replace: true }) }

  const pick = (id: string) => {
    const key = id.replace(NOT_IN_FORMAT, '')
    const error = id.startsWith(NOT_IN_FORMAT) ? 'fora-do-formato' : validateLocks([...keys, key], meta)
    if (error) setRefused(lockMessage(error, displayName(key)))
    else setKeys([...keys, key])
  }

  const search = (text: string) => {
    const words = text.split(/\s+/).map(normalizeName).filter(Boolean)
    const found = meta.pokemon.filter((p) => {
      const name = normalizeName(displayName(p.key))
      return words.length > 0 && words.every((w) => name.includes(w))
    })
    const start = words[0] ?? ''
    const rank = (key: string) =>
      (normalizeName(displayName(key)) === normalizeName(text) ? 0 : normalizeName(key).startsWith(start) ? 1 : 2)
    const option = (p: MetaPokemon) => ({
      id: p.key,
      label: displayName(p.key),
      image: p.image.endsWith(`/${p.dexId}.png`) ? thumb(p.dexId) : p.image, // Megas e formas não têm miniatura
    })
    if (found.length > 0) return found.sort((a, b) => rank(a.key) - rank(b.key)).map(option)
    // Busca por número, ou Pokémon que existe mas não está no formato.
    return searchPokemon(dex, { text }).flatMap((p) => {
      const forms = meta.pokemon.filter((m) => m.dexId === p.id).sort((a, b) => a.key.length - b.key.length)
      return forms.length > 0 ? forms.map(option) : [{ id: `${NOT_IN_FORMAT}${p.name}`, label: `${p.name} (fora do formato)`, image: thumb(p.id) }]
    })
  }

  const [year, month] = meta.month.split('-').map(Number)
  const date = new Date(year, month - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <main className="teams">
      <header className="team-stage">
        <div className="team-intro">
          <h1>Monte seu time de duplas</h1>
          <p>Escolha até cinco Pokémon, ou nenhum. O site completa os seis com golpes, itens e pontos, e explica cada escolha.</p>
        </div>
        <Slots chosen={chosen} onRemove={(key) => { setKeys(keys.filter((k) => k !== key)); setRemovals((n) => n + 1) }} />
        <div className="team-form" ref={form}>
          {keys.length < TEAM_SIZE - 1
            ? <Combobox label="Pokémon que você quer no time" button="Adicionar" trigger="Adicionar Pokémon" search={search} onPick={pick}
                emptyNote={() => 'Nenhum Pokémon com esse nome'} />
            : !urlError && <p className="team-full">Você já escolheu cinco. O site escolhe o sexto.</p>}
          {message && (
            <p className="team-error" role="alert">{message}
              {urlError && <button type="button" className="text-button" onClick={() => setKeys([])}>Recomeçar</button>}
            </p>
          )}
          {!built && <button type="button" className="button button-big" disabled={Boolean(urlError)} onClick={() => { setRefused(''); setBuilt(true) }}>Montar time</button>}
        </div>
        <p className="team-source">
          {`Estatísticas do Smogon de ${date}. Formato ${FORMATS[meta.format] ?? meta.format}, com ${meta.battles.toLocaleString('pt-BR')} partidas.`}
        </p>
      </header>
      {teams.length > 0 && <Results teams={teams} chosen={keys} />}
      {built && !urlError && teams.length === 0 && (
        <p className="notice" role="status">Não há itens suficientes para fechar um time com esses Pokémon. Troque um deles.</p>
      )}
    </main>
  )
}

function Results({ teams, chosen }: { teams: Team[]; chosen: string[] }) {
  // Time recalculado volta para a primeira opção, sem tirar o foco de onde a pessoa está.
  const [picked, setPicked] = useState({ teams, index: 0 })
  const index = picked.teams === teams ? picked.index : 0
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const team = teams[index]
  return (
    <div className="team-result">
      <section className="team-options" aria-labelledby="opcoes">
        <h2 id="opcoes" ref={heading} tabIndex={-1}>Times sugeridos</h2>
        <div className="tabs" role="group" aria-label="Opções de time">
          {teams.map((t, i) => (
            <button key={t.sets.map((s) => s.pokemon.key).join()} type="button" aria-pressed={i === index} onClick={() => setPicked({ teams, index: i })}>
              Opção {i + 1}, nota {Math.round(t.total * 100)}
            </button>
          ))}
        </div>
        <CopyButton key={exportTeam(team)} label="Copiar time" done="Time copiado" text={exportTeam(team)} />
        <p className="team-note">O texto copiado segue o estilo do Pokémon Showdown. Nas Megas, escolha você a habilidade de antes da Mega Evolução.</p>
      </section>
      <ul className="team-cards" aria-label="Time montado">
        {team.sets.map((s) => (
          <li key={s.pokemon.key}><TeamCard set={s} reasons={team.reasons[s.pokemon.key]} chosen={chosen.includes(s.pokemon.key)} /></li>
        ))}
      </ul>
      <p className="team-note team-note-points">Pontos na ordem: PS, Ataque, Defesa, Ataque especial, Defesa especial e Velocidade.</p>
      <div className="team-analysis">
        <ScoreBreakdown total={team.total} parts={team.parts} />
        <ThreatTable threats={team.threats} />
      </div>
    </div>
  )
}
