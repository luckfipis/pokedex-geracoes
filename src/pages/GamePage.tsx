import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { CopyButton } from '../components/CopyButton'
import { ClassicBoard } from '../components/game/ClassicBoard'
import { DescriptionClue } from '../components/game/DescriptionClue'
import { Confetti, SoundToggle } from '../components/game/Feedback'
import { GuessInput } from '../components/game/GuessInput'
import { Countdown, Result } from '../components/game/Result'
import { Shuffle } from '../components/game/Shuffle'
import { Silhouette } from '../components/game/Silhouette'
import { LoadError, Loading } from '../components/LoadError'
import { PokemonCard } from '../components/PokemonCard'
import { loadDescriptions, loadDex } from '../data/load'
import type { Pokemon } from '../data/types'
import { useData } from '../data/useData'
import { dailyPokemon, dayKey, type Mode } from '../game/daily'
import { MODE_LABELS, shareText } from '../game/share'
import { FREE_CHANCES, isOver, loadFreeGame, newFreeGame, saveFreeGame } from '../game/freeGame'
import { scrambleDex, tidyDex } from '../game/scramble'
import { isSoundOn, playTune, saveSound } from '../game/sound'
import { loadProgress, registerGuess, saveProgress } from '../game/storage'
import { useTitle } from '../lib/useTitle'
import { NotFound } from './NotFound'

/** Com quantos erros a descrição mostra cada dica. */
const HINTS = { daily: { region: 3, type: 6 }, free: { region: 2, type: 4 } }

const MODES: Record<Mode, { color: string; text: string; help: string }> = {
  classico: { color: '#ffd426', text: '#14194a', help: 'Cada palpite mostra o que combina com o Pokémon escondido. "Maior" quer dizer que a resposta é maior que o seu palpite.' },
  silhueta: { color: '#2438c9', text: '#ffffff', help: 'Descubra pela sombra. Cada erro revela um pedaço da figurinha.' },
  descricao: { color: '#3cc463', text: '#14194a', help: 'Descubra pelo texto da Pokédex.' },
}

export function GamePage() {
  const { modo } = useParams()
  const [params] = useSearchParams()
  const dex = useData(loadDex)
  useTitle('Quem é esse Pokémon? | Pokédex')
  if (!modo || !Object.hasOwn(MODES, modo)) return <NotFound title="Página não encontrada" />
  if (dex.status === 'loading') return <Loading what="o jogo" />
  if (dex.status === 'error') return <LoadError what="o jogo" onRetry={dex.retry} />
  const mode = modo as Mode
  return params.get('livre') === '1'
    ? <FreeGame key={`livre-${mode}`} dex={dex.data} mode={mode} />
    : <DailyGame key={mode} dex={dex.data} mode={mode} />
}

function DailyGame({ dex, mode }: { dex: Pokemon[]; mode: Mode }) {
  const [progress, setProgress] = useState(() => loadProgress(mode, dayKey(new Date())))
  const answer = dailyPokemon(dex, mode, progress.day)
  const startToday = () => setProgress(loadProgress(mode, dayKey(new Date())))

  // Aba esquecida aberta de um dia para o outro: troca de Pokémon se a partida ainda não começou.
  const untouched = progress.guesses.length === 0
  useEffect(() => {
    if (!untouched) return
    const refresh = () => setProgress((p) => (dayKey(new Date()) === p.day ? p : loadProgress(mode, dayKey(new Date()))))
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => { window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [untouched, mode])

  const guess = (id: number) => {
    // Sem palpites ainda e o dia já virou: o palpite vale para o Pokémon de hoje.
    const today = dayKey(new Date())
    const current = untouched && today !== progress.day ? loadProgress(mode, today) : progress
    const next = registerGuess(current, id, dailyPokemon(dex, mode, current.day).id)
    setProgress(next)
    saveProgress(mode, next)
    return next.won
  }
  const tries = progress.guesses.length
  return (
    <Round key={progress.day} dex={dex} mode={mode} free={false} answer={answer} guesses={progress.guesses} onGuess={guess}
      label={`Pokémon do dia ${progress.day.split('-').reverse().join('/')}`}
      result={progress.won && (
        <Result title={`É ${answer.name}!`}>
          {mode === 'descricao' && <p>A Pokédex voltou ao normal.</p>}
          <p>Você acertou em {tries === 1 ? '1 palpite' : `${tries} palpites`}.</p>
          <p>{`Sequência: ${progress.streak === 1 ? '1 dia' : `${progress.streak} dias`}`}</p>
          <CopyButton label="Copiar resultado" done="Resultado copiado" text={shareText(mode, progress, dex, answer)} />
          <Countdown day={progress.day} onNewDay={startToday} />
        </Result>
      )} />
  )
}

function FreeGame({ dex, mode }: { dex: Pokemon[]; mode: Mode }) {
  const [game, setGame] = useState(() => loadFreeGame(dex, mode))
  const [round, setRound] = useState(0)
  useEffect(() => saveFreeGame(mode, game), [mode, game])
  const { guesses, gaveUp } = game
  const answer = dex[game.answerId - 1]
  const won = guesses.includes(answer.id)
  const lost = !won && !gaveUp && guesses.length >= FREE_CHANCES
  const over = isOver(game)
  return (
    <Round key={round} autoFocus={round > 0} dex={dex} mode={mode} free answer={answer} guesses={guesses} label="Modo livre"
      onGuess={(id) => {
        setGame((g) => (g.guesses.includes(id) ? g : { ...g, guesses: [...g.guesses, id] }))
        return id === answer.id
      }}
      onGiveUp={() => setGame((g) => ({ ...g, gaveUp: true }))}
      result={over && (
        <Result title={won ? `É ${answer.name}!` : `Era ${answer.name}`}>
          {lost && <p>Suas {FREE_CHANCES} chances acabaram.</p>}
          {won && mode === 'descricao' && <p>A Pokédex voltou ao normal.</p>}
          {won && <p>Você acertou em {guesses.length === 1 ? '1 palpite' : `${guesses.length} palpites`}.</p>}
          <button type="button" className="button" onClick={() => { setGame(newFreeGame(dex, mode)); setRound((n) => n + 1) }}>Jogar outra vez</button>
        </Result>
      )} />
  )
}

interface RoundProps {
  dex: Pokemon[]; mode: Mode; free: boolean; label: string; answer: Pokemon; guesses: number[]
  autoFocus?: boolean
  /** Registra o palpite e diz se acertou. */
  onGuess: (id: number) => boolean; onGiveUp?: () => void; result: ReactNode
}

function Round({ dex, mode, free, label, answer, guesses, onGuess, onGiveUp, result, autoFocus }: RoundProps) {
  const tried = guesses.map((id) => dex[id - 1]).reverse()
  const misses = guesses.filter((id) => id !== answer.id).length
  const { color, text, help } = MODES[mode]
  const hints = free ? HINTS.free : HINTS.daily
  const chances = FREE_CHANCES - misses
  const last = tried[0]
  const [fx, setFx] = useState<{ won: boolean; count: number } | null>(null)
  const [sound, setSound] = useState(isSoundOn)

  // No modo Descrição a partida começa com a Pokédex sendo embaralhada.
  const [shuffling] = useState(mode === 'descricao' && guesses.length === 0)
  useEffect(() => {
    // Som só depois de algum toque na página: antes disso o navegador bloqueia.
    if (shuffling && isSoundOn() && navigator.userActivation?.hasBeenActive) playTune('embaralhar')
  }, [shuffling])

  // A Pokédex fica bagunçada até a pessoa acertar, para não dar para procurar a resposta nela.
  const solved = guesses.includes(answer.id)
  useEffect(() => {
    if (mode === 'descricao' && !solved) scrambleDex(free ? '/jogo/descricao?livre=1' : '/jogo/descricao')
  }, [mode, solved, free])

  const guess = (id: number) => {
    const won = onGuess(id)
    if (won && mode === 'descricao') tidyDex()
    setFx((f) => ({ won, count: (f?.count ?? 0) + 1 }))
    if (sound) playTune(won ? 'acerto' : 'erro')
  }
  const changeSound = (on: boolean) => {
    setSound(on)
    saveSound(on)
    if (on) playTune('ligado')
  }
  // Dois nomes alternados fazem a animação recomeçar a cada erro seguido.
  const effect = fx ? (fx.won ? 'acerto' : `erro-${fx.count % 2}`) : undefined
  return (
    <main className={shuffling ? 'game game-shuffling' : 'game'}>
      <header className="game-stage" data-fx={effect} style={{ background: color, color: text }}>
        {fx?.won && <Confetti />}
        {shuffling && <Shuffle total={dex.length} />}
        <div className="game-intro">
          <nav className="tabs" aria-label="Modo de jogo">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <Link key={m} to={`/jogo/${m}${free ? '?livre=1' : ''}`} aria-current={m === mode ? 'page' : undefined}>{MODE_LABELS[m]}</Link>
            ))}
            <SoundToggle on={sound} onChange={changeSound} />
          </nav>
          <h1>Quem é esse Pokémon?</h1>
          <p className="game-label">
            <span>{label}</span>
            <Link to={free ? `/jogo/${mode}` : `/jogo/${mode}?livre=1`}>{free ? 'Voltar ao Pokémon do dia' : 'Jogar no modo livre'}</Link>
          </p>
          {result || (
            <>
              <p className="game-help">{help}{mode === 'descricao' && ` Com ${hints.region} erros aparece a região, e com ${hints.type}, o tipo. A Pokédex fica embaralhada até você acertar.`}</p>
              {free && (
                <p className="chances">
                  <span className="chance-dots" aria-hidden="true">
                    {Array.from({ length: FREE_CHANCES }, (_, i) => <span key={i} className={i < chances ? undefined : 'spent'} />)}
                  </span>
                  <span>{chances === 1 ? '1 chance' : `${chances} chances`}</span>
                </p>
              )}
              <GuessInput dex={dex} guessed={guesses} autoFocus={autoFocus} onGuess={guess} />
              {onGiveUp && <button type="button" className="text-button" onClick={onGiveUp}>Mostrar resposta</button>}
            </>
          )}
        </div>
        <div className={`slot slot-${mode}`}>
          {fx && !fx.won && !result && <span key={fx.count} className="miss-mark" aria-hidden="true">✕</span>}
          {result
            ? <div className="slot-filled"><PokemonCard pokemon={answer} /></div>
            : mode === 'silhueta' ? <Silhouette image={answer.image} misses={misses} />
              : mode === 'descricao' ? <Description answer={answer} misses={misses} hints={hints} />
                : <span className="slot-empty" aria-hidden="true">?</span>}
        </div>
      </header>
      <p className="sr-only" role="status">
        {last && !result && `${last.name} não é a resposta. Palpites: ${guesses.length}.`}
      </p>
      {tried.length > 0 && (
        <section className="game-guesses" aria-labelledby="palpites">
          <h2 id="palpites">Palpites: {tried.length}</h2>
          {mode === 'classico' ? <ClassicBoard guesses={tried} answer={answer} /> : (
            <ul className="sticker-grid" aria-label="Palpites">
              {tried.map((p) => (
                <li key={p.id} aria-label={p.name} className={p.id === answer.id ? 'tried tried-right' : 'tried'}>
                  <PokemonCard pokemon={p} /><span>{p.id === answer.id ? 'Certo' : 'Errado'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}

function Description({ answer, misses, hints }: { answer: Pokemon; misses: number; hints: { region: number; type: number } }) {
  const descriptions = useData(loadDescriptions)
  if (descriptions.status === 'loading') return <p className="slot-message" role="status">Carregando a descrição…</p>
  return <DescriptionClue hints={hints} answer={answer} misses={misses} translated={descriptions.status === 'ready' ? descriptions.data[answer.id] : undefined} />
}
